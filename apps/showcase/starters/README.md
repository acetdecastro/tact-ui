# Rezly waitlist starters

One task exercises the same theme and control choices in two independent apps. Add a party of 1–12 guests, find a guest, seat them, relaunch, then return them to Waiting. Clear seated parties to end service. Each app stores its own list on this device. There is no shared service, login, payment or sync. Use test names. Pick a new app identifier and storage key before building another product.

## Run the extracted starters

Start in **Waiting** and add a test party from the empty list. Search appears once there are guests. Try an unmatched name, clear the search and seat the party. Check the confirmation, switch to **Seated** and return the party. The iPhone app also gives haptic feedback on supported devices. Larger accessibility text takes priority over the place card illustration.

Run `npm run pack:local` in the tact-ui repository and extract `artifacts/Rezly-2.5.0.zip` **outside the workspace**. You can move the resulting folder intact. It includes both apps and their local dependencies.

From the extracted `web` directory, use Node 24 and npm 11.

```sh
npm install
npm run build
npm run dev
```

Open the local URL printed by Vite. Keep both vendored tarballs with your new lockfile. The React app uses the compiled stylesheet and the public React package without Next.js, Tailwind or a workspace alias.

On a Mac open `ios/Rezly.xcodeproj`, select Rezly and run on an iPhone simulator with iOS 16 or newer. The project references the sibling TactUI package. Use Product → Test on an iOS 17 or newer simulator to exercise the workflow with an isolated list. For a device build, select your own signing team. The project includes no signing credentials.

## Work in the repository

The [web sources](web/) are an installation template. In the repository the installer supplies both tact-ui dependencies during the consumer test. The [iOS project](ios/Rezly.xcodeproj) links the root package for local development. The release process changes only the dependency locations in the copies it ships.

Run `npm run test:consumer` and `npm run test:ios` from the repository root. To check an upgrade, provide a trusted, extracted prior web release and a prior Swift package folder. The web test installs the prior release, creates both waiting and seated records and carries them through the upgrade. The native check compiles the original Swift examples against each version. It runs the new iOS apps against the current release.

```sh
TACT_PREVIOUS_RELEASE=/path/to/tact-ui-2.4.0 npm run test:consumer
TACT_PREVIOUS_SWIFT=/path/to/TactUI-2.4.0 npm run test:ios
```

The local installer produces a relative file dependency for each web package. To upgrade a copied iOS app, add the new Swift package alongside the old one and change the project’s local package reference. Keep the previous package available until the new build passes the same workflow.
