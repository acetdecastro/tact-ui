#!/bin/bash
# Isolate the release, both consumers and a disposable simulator from working projects.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -z "${DEVELOPER_DIR:-}" && -d /Applications/Xcode.app ]]; then
  export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
fi
tmp=$(mktemp -d "${TMPDIR:-/tmp}/tact-ios.XXXXXX")
device=""
service=""
cleanup() {
  if [[ -n "$service" ]]; then
    kill "$service" 2>/dev/null || true
    wait "$service" 2>/dev/null || true
  fi
  if [[ -n "$device" ]]; then
    xcrun simctl shutdown "$device" >/dev/null 2>&1 || true
    xcrun simctl delete "$device"
  fi
  rm -rf "$tmp"
}
trap cleanup EXIT
version=$(node -p 'require("./package.json").version')
name="TactUI-$version"
node scripts/pack.mjs --swift-only
(cd artifacts && shasum -a 256 -c "$name.zip.sha256")
unzip -q "artifacts/$name.zip" -d "$tmp"
test "$(cat "$tmp/$name/VERSION")" = "$version"
cmp packages/swift/NOTICE.md "$tmp/$name/NOTICE.md"
cmp packages/tokens/generated/TactTokens.swift "$tmp/$name/Sources/TactTokens/TactTokens.swift"
# A consumer using the original 2.3 component surface must compile unchanged.
check_examples() {
  local package="$1"
  swift build --package-path "$package" --target TactUI
  local bin
  bin=$(swift build --package-path "$package" --show-bin-path)
  swiftc -swift-version 6 -typecheck -I "$bin" -I "$bin/Modules" apps/swift-examples/Examples.swift
  echo "Unchanged examples compiled with $(basename "$package")"
}
if [[ -n "${TACT_PREVIOUS_SWIFT:-}" ]]; then
  check_examples "$TACT_PREVIOUS_SWIFT"
fi
swift test --package-path "$tmp/$name"
check_examples "$tmp/$name"

# Compile the skill's copyable SwiftUI example against the installed release.
sed -n '/^```swift$/,/^```$/p' skills/tact-ui/references/swiftui.md | sed '1d;$d' > "$tmp/SkillNameEditor.swift"
test -s "$tmp/SkillNameEditor.swift"
bin=$(swift build --package-path "$tmp/$name" --show-bin-path)
swiftc -swift-version 6 -typecheck -I "$bin" -I "$bin/Modules" "$tmp/SkillNameEditor.swift"

# Pick an installed runtime and a device type it actually supports.
read -r model runtime < <(xcrun simctl list runtimes --json | node --input-type=module -e '
  import { readFileSync } from "node:fs";
  const { runtimes } = JSON.parse(readFileSync(0, "utf8"));
  const selected = runtimes.filter((r) => r.isAvailable && r.identifier.includes("SimRuntime.iOS-"))
    .sort((a, b) => b.version.localeCompare(a.version, "en", { numeric: true }))[0];
  if (!selected) throw Error("Install an iOS simulator runtime in Xcode.");
  const model = selected.supportedDeviceTypes.find((d) => /^iPhone [0-9]+$/.test(d.name));
  console.log(model.identifier, selected.identifier);
')
device=$(xcrun simctl create "TactUI release checks" "$model" "$runtime")
echo "Checking $name on $model with $runtime"
xcrun simctl boot "$device"
mkdir -p artifacts/ios
check() {
  local scheme="$1"
  shift
  local log="artifacts/ios/$scheme.log"
  if ! xcodebuild "$@" -scheme "$scheme" -destination "platform=iOS Simulator,id=$device" \
      -parallel-testing-enabled NO -disableAutomaticPackageResolution \
      -derivedDataPath "$tmp/build-$scheme" test > "$log" 2>&1; then
    tail -100 "$log"
    cp -R "$tmp/build-$scheme/Logs/Test" "artifacts/ios/$scheme-results" || true
    return 1
  fi
  # XCTest may report zero tests before the Swift Testing suite starts.
  grep -E 'Test run with [1-9][0-9]* tests?.* passed|Executed [1-9][0-9]* tests?, with 0 failures' "$log" | tail -1
}

check TactUI-Package
for app in TactCatalog Rezly; do
  if [[ "$app" == TactCatalog ]]; then
    source=apps/ios
  else
    source=apps/showcase/starters/ios
    # Give the simulator a private, ephemeral service on an OS-assigned port.
    export TEST_RUNNER_REZLY_HOST_CODE=hosttest TEST_RUNNER_REZLY_VIEWER_CODE=viewtest
    REZLY_HOST_CODE="$TEST_RUNNER_REZLY_HOST_CODE" REZLY_VIEWER_CODE="$TEST_RUNNER_REZLY_VIEWER_CODE" \
      REZLY_DATABASE=:memory: PORT=0 node apps/showcase/starters/web/server.mjs > "$tmp/service-url" &
    service=$!
    for ((i=0; i<100; ++i)); do
      [[ -s "$tmp/service-url" ]] && break
      kill -0 "$service"
      sleep 0.1
    done
    read -r TEST_RUNNER_REZLY_SERVER < "$tmp/service-url"
    export TEST_RUNNER_REZLY_SERVER
  fi
  cp -R "$source" "$tmp/$app"
  project="$tmp/$app/$app.xcodeproj"
  sed -i '' "s|relativePath = \"[./]*\";|relativePath = \"../$name\";|" "$project/project.pbxproj"
  grep -Fq "relativePath = \"../$name\";" "$project/project.pbxproj"
  check "$app" -project "$project"
  if [[ "$app" == TactCatalog ]]; then
    diff -r "$source/Catalog/Samples" "$tmp/build-$app/Build/Products/Debug-iphonesimulator/$app.app/Samples"
  else
    grep -q 'testSharedWaitlist.*passed' "artifacts/ios/$app.log" || {
      echo "The shared waitlist test did not run to completion."
      exit 1
    }
  fi
  for style in light dark; do
    xcrun simctl ui "$device" appearance "$style"
    if [[ "$style" == dark ]]; then
      xcrun simctl ui "$device" content_size accessibility-large
    fi
    xcrun simctl launch --terminate-running-process "$device" "local.tactui.$app"
    sleep 3
    xcrun simctl io "$device" screenshot "artifacts/ios/$app-$style.png"
  done
  xcrun simctl ui "$device" content_size large
  xcrun simctl ui "$device" appearance light
done
