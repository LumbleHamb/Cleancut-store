# CleanCut Store

The app store for **CleanCut Suite** on CasaOS, ZimaOS, Umbrel and Portainer.

**CleanCut Suite: an all-in-one media manager and profanity filter for Plex.** It finds and adds
new movies and shows, like Radarr, Sonarr and a download client in one app, and works with sources
you add yourself: no sources are included or enabled by default, and you're responsible for what
you download. It cleans the language automatically: it mutes just the word, not the whole line,
stars it out in the subtitles, and listens to the audio when subtitles are missing. The original
audio stays inside each file as a backup track. Clean titles get a Kid Safe label in Plex, so kid
profiles only see clean titles within the age limit you choose, and there's an optional built-in
VPN with a kill switch. CleanCut Cleaner is just the cleaning, for media you already have.

Try it free on 3 movies and 10 TV episodes, with every feature and no card. Then it's **$2.99**
(CleanCut Cleaner) or **$5.99** (CleanCut Suite), once; Cleaner to Suite later is $3. These are
launch prices, and they end on **January 1, 2027**: from then on new buyers pay $9.99 (Cleaner)
or $14.99 (Suite), and Cleaner to Suite is $5. If you've bought, your price never changes and it's
yours forever, with free updates. There is no CleanCut subscription. 30-day money-back guarantee: if CleanCut won't run on your server, or
doesn't do what its page says, email ethen@harrelsons.org within 30 days and we'll refund you in
full.

More about CleanCut: https://shop.harrelsons.org/cleancut/

## Add this store

Add the store once. After that, CleanCut shows up in your App Store like any other app, and
its updates show up there too.

### CasaOS

1. Open **App Store**.
2. At the top right, click the button that shows how many apps there are (for example
   **"120 apps"**), then choose **More apps**. (If you have never added a store, it's a single
   **More apps** button with a **+** sign.)
3. Paste this address and click **Add**:

   ```
   https://github.com/LumbleHamb/cleancut-store/archive/refs/heads/main.zip
   ```

4. Search for **CleanCut** and click **Install**.

### ZimaOS

1. Open **App Store** and find the option to add a store source (on most ZimaOS versions it's a
   button at the top right of the App Store).
2. Paste this address and add it:

   ```
   https://cdn.jsdelivr.net/gh/LumbleHamb/cleancut-store@gh-pages/store.json
   ```

3. Search for **CleanCut** and click **Install**. If it doesn't show up straight away, refresh
   the page.

ZimaOS menu names change between versions. If yours look different, look for the option to add
an app store source inside the App Store.

### After installing

Open CleanCut (port 8585) and follow the setup guide. It takes about ten minutes. The first
question is what you'd like CleanCut to do: clean the movies and shows already on your Plex, or
also find and download new ones.

CleanCut sees your movies and shows under `/media` (your `/DATA/Media` folder). If they're on
another drive, change the `/media` folder under **Volumes** before you install. CleanCut adds a
clean audio track to each file, so **back up anything irreplaceable first**.

Full install guide: https://shop.harrelsons.org/cleancut/install/

## Install on Umbrel

1. Open the **App Store**, click the **⋯** button at the top right and choose
   **Community App Stores**.
2. Paste this address and click **Add**:

   ```
   https://github.com/LumbleHamb/cleancut-store
   ```

3. Open the **CleanCut App Store**, choose **CleanCut Suite** and click **Install**.

CleanCut cleans the movies and shows in your Umbrel **Downloads** folder, the same folder the
Plex app from the Umbrel App Store uses (inside CleanCut it's `/media`). CleanCut adds a clean
audio track to each file, so **back up anything irreplaceable first**. Open CleanCut from your
home screen and follow the setup guide.

## Install on Portainer

1. In Portainer, go to **Settings** > **App Templates**.
2. Paste this address in the **URL** field and click **Save settings**:

   ```
   https://cdn.jsdelivr.net/gh/LumbleHamb/cleancut-store@main/portainer/templates.json
   ```

3. Go to **Templates** > **Application** in your environment and choose **CleanCut Suite**.
4. Set **Movies and shows folder** to the same folder Plex uses (it becomes `/media`), check
   the other folders and IDs, and click **Deploy the stack**.
5. Open CleanCut on port 8585 and follow the setup guide.

This replaces Portainer's own template list with CleanCut's. To keep both, use the compose
file directly instead: **Stacks** > **Add stack** > **Repository**, repository URL
`https://github.com/LumbleHamb/cleancut-store`, compose path `portainer/docker-compose.yml`,
and add a `MEDIA_PATH` environment variable.

## Moving from a Custom Install

Did you install CleanCut by pasting its compose file (Custom Install)? You can switch to the
store in three steps. Your settings, word list and history carry over, because the app name
(`clean-media`) and its settings folder (`/DATA/AppData/clean-media/config`) are the same.

1. Uninstall CleanCut and **keep its data**: leave **Delete userdata ( config folder )**
   unticked.
2. Add this store (see above).
3. Install CleanCut from the store. Open it on port 8585 and it picks up where you left off.

## Help

Questions or problems: https://shop.harrelsons.org/cleancut/help/

## License

The files in this repository (the store listing, pictures and build workflow) are under the MIT
License. See [LICENSE](LICENSE).

CleanCut Suite itself is commercial software with a free trial. The MIT License does not cover
it; it has its own license (EULA).
