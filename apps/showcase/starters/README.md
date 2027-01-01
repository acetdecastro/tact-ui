# Rezly waitlist starters

One task exercises the same theme and control choices in two independent apps. Add a party of 1–12 guests, find a guest, seat them, relaunch, then return them to Waiting. Clear seated parties to end service. By default each app keeps a separate list on that device. For a cross-client workflow, [start the shared service](#share-a-list-with-the-iphone-simulator). Use test names in both modes. Pick a new app identifier and storage key before building another product.

## Run the extracted starters

Start in **Waiting** and add a test party from the empty list. Search appears once there are guests. Try an unmatched name, clear the search and seat the party. Check the confirmation, switch to **Seated** and return the party. The iPhone app also gives haptic feedback on supported devices. Larger accessibility text takes priority over the place card illustration.

Download `Rezly-2.10.1.zip` from the [2.10.1 release](https://github.com/acetdecastro/tact-ui/releases/tag/v2.10.1) or build it under `artifacts/` with `npm run pack:local` in the repository. Extract the ZIP **outside the workspace**. Keep the folder intact when moving it. It includes both apps, their local dependencies and the optional shared service.

From the extracted `web` directory, use Node 24 and npm 11.

```sh
npm install
npm run build
npm run dev
```

Open the local URL printed by Vite. Keep both vendored tarballs with your new lockfile. The React app uses the compiled stylesheet and the public React package without Next.js, Tailwind or a workspace alias.

On a Mac open `ios/Rezly.xcodeproj`, select Rezly and run on an iPhone simulator with iOS 16 or newer. The project references the sibling TactUI package. Use Product → Test on an iOS 17 or newer simulator to exercise the workflow with an isolated list. For a device build, select your own signing team. The project includes no signing credentials.

## Share a list with the iPhone simulator

Run the commands below from the extracted `web` directory after `npm install`. Replace the example codes with two distinct test values.

```sh
npm run build
REZLY_HOST_CODE=examplehost REZLY_VIEWER_CODE=exampleview npm run shared
```

Open [the shared list](http://127.0.0.1:4191/shared) and sign in with the host code. In Xcode, choose **Product → Scheme → Edit Scheme → Run → Arguments**. Under **Environment Variables**, add `REZLY_SERVER` with the value `http://127.0.0.1:4191`. Run Rezly on the simulator and enter the host code. To choose a different port, set `PORT` when starting the service and use its printed address in both clients.

1. Add a party on the web. On the simulator choose **Refresh** to load it. Edits sync on request. There is no background polling.
2. Seat that guest on the phone, then try seating them on the web before refreshing. The service rejects the stale request and returns the latest list. Check **Seated** on both clients.
3. Sign out and use the viewer code. Check the totals, search and switch lists. Only hosts can add, seat, return or clear parties. The service enforces the role on every write.
4. Turn the browser network offline while adding a party. Reconnect and retry. The same draft keeps its identifier, so a lost response cannot add the guest twice. If you cancel an unconfirmed addition, refresh before entering it again.
5. Sign-in sessions last 30 minutes and live in memory. If the session expires during an addition, sign in again as a host, check the draft and retry. Closing or reloading the app ends the local session and discards the draft.

The service uses an in-memory SQLite database by default. To keep test records across server restarts, set `REZLY_DATABASE` to an absolute path outside the checkout, such as `"$HOME/rezly-test.sqlite"`. Restarting invalidates all sessions. A transaction checks the submitted list version, applies one change and stores a request receipt. A repeated request returns the current list. A conflicting change requires a new decision. Clearing seated parties removes their names from the list. Receipts retain a request ID and a fingerprint of each accepted change.

This service binds to loopback for local testing with synthetic data. It serves the built React app and a JSON API. It has no individual staff accounts, remote access or payment integration. Before using real guest data, connect your product’s identity service, authenticated transport, retention rules and access controls. Keep these integrations in the product. The UI packages require no server.

To go back to separate lists, remove `REZLY_SERVER` from the run scheme and use `npm run dev` on the web. Neither mode imports or overwrites the other mode’s data.

## Work in the repository

The [web sources](web/) are an installation template. In the repository the installer supplies both tact-ui dependencies during the consumer test. The [iOS project](ios/Rezly.xcodeproj) links the root package for local development. The release process changes only the dependency locations in the copies it ships.

Run `npm run test:consumer` and `npm run test:ios` from the repository root. To check an upgrade, provide a trusted, extracted prior web release and a prior Swift package folder. The web test installs the prior release, creates both waiting and seated records and carries them through the upgrade. The native check compiles the original Swift examples against each version. It runs the new iOS apps against the current release.

```sh
TACT_PREVIOUS_RELEASE=/path/to/tact-ui-2.10.0 npm run test:consumer
TACT_PREVIOUS_SWIFT=/path/to/TactUI-2.10.0 npm run test:ios
```

The local installer produces a relative file dependency for each web package. To upgrade a copied iOS app, add the new Swift package alongside the old one and change the project’s local package reference. Keep the previous package available until the new build passes the same workflow.
