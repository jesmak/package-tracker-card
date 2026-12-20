# Package tracker card

Home Assistant dashboard card that lists the packages coming to you, from any package tracking integration.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/packages-light.png#gh-light-mode-only" width="400" alt="Five packages from two carriers, four coming and one sent in a colour of its own, one ready for pickup, three on their way and one delivered, each with its progress in steps, its status and its latest event">
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/packages-dark.png#gh-dark-mode-only" width="400" alt="Five packages from two carriers, four coming and one sent in a colour of its own, one ready for pickup, three on their way and one delivered, each with its progress in steps, its status and its latest event">
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/pickup-light.png#gh-light-mode-only" width="400" alt="A package ready for pickup at a parcel locker, with its weight, the locker door and the pickup code, and the deadline for picking it up">
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/pickup-dark.png#gh-dark-mode-only" width="400" alt="A package ready for pickup at a parcel locker, with its weight, the locker door and the pickup code, and the deadline for picking it up">
</p>

## What is it?

A custom card that shows the packages on their way to you, or sent by you, how far each one has got, and what happened
to it last and when. Packages still moving are listed first, with the most recently moved at the top, and finished ones
fall to the bottom. Clicking a package, or only its number if you prefer, opens the carrier's own tracking page for it.

The card doesn't know any carrier. It reads a sensor's `packages` attribute, so any integration that writes its
packages in the [package format](#data) works, and one card can list packages from several of them together. These
integrations write it:

- [Posti package tracking](https://github.com/jesmak/posti_tracking)
- [Matkahuolto package tracking](https://github.com/jesmak/matkahuolto_tracking)

Integrations that write the format carry the GitHub topic
[`package-tracker-card-source`](https://github.com/topics/package-tracker-card-source), so that's where to look for
more. If you make one, give its repository the topic too.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/package-tracker-card`
2. Open Package tracker card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/package-tracker-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/package-tracker-card.js` and type JavaScript
4. Refresh your browser

## Options

The card has a visual editor. Add it from the card picker and choose the sensors. Every option can be set there,
except the three [set in YAML only](#options-set-in-yaml-only).

| Name                         | Type           | Description                                                                                                                                          | Default                                   |
| ---------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `type`                       | string         | **Required.** `custom:package-tracker-card`                                                                                                          |                                           |
| `entity`                     | string or list | **Required.** The sensor, or sensors, whose packages are listed                                                                                      |                                           |
| `layout`                     | string         | `full`, `overview`, `compact` or `line` ([Layouts](#layouts))                                                                                        | `full`                                    |
| `title`                      | string         | Shown at the top of the card. A space for none                                                                                                       | `Packages`                                |
| `icon_mode`                  | string         | `auto` is the icon of the most pressing thing about the packages. `custom` is `icon`, and no icon without one                                        | `custom` with an `icon`, otherwise `auto` |
| `icon`                       | string         | An icon of your own, such as `mdi:package-variant`, with `icon_mode: custom`                                                                         |                                           |
| `icon_color`                 | boolean        | Whether the icon takes the colour of the most pressing thing                                                                                         | `true`                                    |
| `statuses`                   | list           | List only the packages with these [statuses](#data)                                                                                                  | all                                       |
| `direction`                  | string         | `all`, `incoming` or `outgoing`, the packages sent by the user                                                                                       | `all`                                     |
| `max_events`                 | number         | List at most this many incoming packages. A whole number above 0                                                                                     | all                                       |
| `max_sent_events`            | number         | List at most this many sent packages. A whole number above 0                                                                                         | all                                       |
| `list_rows`                  | number         | The list's greatest height in rows of a sections view, 1 or more, while the card's height follows its content ([Size](#size)). A longer list scrolls | `6`                                       |
| `show_progress`              | boolean        | Show how far the package has got, in six steps                                                                                                       | `true`                                    |
| `show_latest_event`          | boolean        | Show the status and when it last changed                                                                                                             | `true`                                    |
| `show_latest_event_message`  | boolean        | Show what the tracking service last said                                                                                                             | `true`                                    |
| `show_latest_event_location` | boolean        | Show where that happened                                                                                                                             | `true`                                    |
| `show_origin`                | boolean        | Show who sent the package, or who a sent one goes to                                                                                                 | `true`                                    |
| `show_destination`           | boolean        | Show where it is going, or where it is picked up                                                                                                     | `true`                                    |
| `show_pickup`                | boolean        | Add the pickup deadline, or the estimate, to that line                                                                                               | `true`                                    |
| `show_details`               | boolean        | Show the weight and how many parcels the shipment has                                                                                                | `false`                                   |
| `show_sensors`               | boolean        | With nothing to list, name each sensor and when it last checked                                                                                      | `true`                                    |
| `wrap_text`                  | boolean        | Wrap long texts over several lines instead of cutting them short, while the card's height follows its content                                        | `false`                                   |
| `pickup_code`                | string         | `hidden`, `always`, or `toggle` to reveal it when clicked                                                                                            | `hidden`                                  |
| `tracking_link`              | string         | `row`, `number`, or `none`, what opens the tracking page. `number` is for `full` only, elsewhere it counts as `row`                                  | `row`                                     |

A line is left out when the package has nothing to put on it, so a package without a known place for its latest event
simply shows one line fewer. Sensors that aren't there, or that aren't package sensors, are counted on a line over the
packages of the others, or as an icon where the layout has no room for a line. Their entity IDs are behind the line's
info button. When none of the sensors can be shown, the card says why in its middle.

### Options set in YAML only

These are for a dashboard fitted by hand, such as a wall display. The visual editor leaves them as they are.

| Name             | Type    | Description                                                                                                                                                                                    | Default |
| ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `rows`           | number  | Holds the card to this many rows of a sections view, 3 or more, where there is no layout tab to do it, such as a masonry or panel view or a stack. Rows set in the layout tab are used instead |         |
| `height`         | number  | Holds the card to this many pixels instead, 184 or more, for a dashboard fitted by the pixel. `rows` is used instead when both are set                                                         |         |
| `hide_scrollbar` | boolean | Hides the list's scrollbar. The list still fades at the edge where it runs on                                                                                                                  | `false` |

## What it shows

Six steps say how far the package has got, from waiting through received, in transit, being delivered and ready for
pickup to delivered. They are coloured by its status, blue while the carrier has it, green once it can be picked up, grey when it
is done and red if it was returned or something went wrong. Beside them are the status and the moment it last changed.

Under that are the lines you have left on. They say what the carrier last said, where that happened, who sent it and
where it is going. A pill at the end of the shipment number's line names the service the package came from, which
matters when one card lists several.

The header counts the packages on their way, incoming and sent, as an arrow down and an arrow up with a number. When
the card lists both, the sent count is in the theme's primary colour, as is each sent package's number. A delivered or
returned package isn't counted. The counts take every package the card would list, also those past
`max_events`, and a card that lists only one way counts only that.

The icon before the title says the most pressing thing about the packages, in its colour. Packages ready for pickup come
first, then those with an exception, those being delivered today and the rest on their way. `icon_mode: custom` puts an
icon of your own in its place, or none without an `icon`.

Clicking a package, or pressing Enter on its number, opens the tracking page its integration gives for it. A package
without one isn't clickable.

| `tracking_link` | What opens the page                                                        |
| --------------- | -------------------------------------------------------------------------- |
| `row`           | A click anywhere on the package                                            |
| `number`        | A click on the shipment number only, so a stray tap elsewhere does nothing |
| `none`          | Nothing. The packages are not links at all                                 |

`statuses` lists only the packages with one of the statuses given, which makes room for a card of its own for the
packages waiting to be picked up. `direction` lists only the packages coming to you, or only those you sent, when the
integration says which way a package goes. `max_events` counts only the incoming packages that are left, and
`max_sent_events` the sent ones, so that many sent packages can't push those coming to you off the card.

When `direction` is `all`, as it is by default, a package's colour says which way it goes. A sent package's number is
in the theme's primary colour, like the sent count in the header. When the card lists only one way, nothing is
coloured, since there is nothing to tell apart. A package whose direction the integration doesn't give counts as
incoming.

A package you sent names its recipient where a received one names its sender. It never shows a pickup code or a QR
code, whatever `pickup_code` says, since those are the recipient's.

With nothing to list, the header's counts are 0, the card says **no packages on the way** in a box where its packages
would be, and under it shows each of its sensors as a pill, with how long ago it last checked for packages, so an empty
card can be told apart from one whose integration has stopped working. A pill
names the carrier its device gives as manufacturer, and the sensor's full name when the device has been renamed or
another sensor has the same carrier. Hovering over a pill shows the full name and time. A sensor that is unavailable
gets a pill marked **not available** in the warning colour, and is shown above the packages of the others when they
have some. With `show_sensors` off, an empty card shows only a sensor that isn't available, and while every sensor
answers, the box says when they last checked.

### The destination line

One line says where the package is going and by when. The **pickup point** stands in for the destination whenever the
tracking integration sends one, since they are the same place said twice.

A package that is still on its way shows its **estimated delivery**. One waiting at a pickup point shows **how long it
is kept** instead, because the estimate is of no more use once it has arrived. Not every carrier gives that deadline,
and without one a package waiting for pickup shows its place alone. A delivered package shows the place only.

`show_destination` hides the place and `show_pickup` the time, so turning off one leaves the other on its own line.

### The pickup code

The pickup code collects the package, so it is never shown unless asked for. It sits beside the tracking service's
own message, the one that says the package can be collected, and moves to the destination line when that message is
hidden.

| `pickup_code` | What it does                                                         |
| ------------- | -------------------------------------------------------------------- |
| `hidden`      | Never shown, whatever the integration sends                          |
| `always`      | Shown beside the status message                                      |
| `toggle`      | Covered with dots. Clicking reveals it, and clicking again covers it |

The integration has to send the code too, and most keep it off by default, so switching it on takes both. At a locker
with a keypad on every door, the door comes first, as `17 · 12345678`, and is covered along with the code. A delivered
or returned package has nothing left to collect, so its code is not shown.

### The QR code

<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/qr-light.png#gh-light-mode-only" width="510" alt="A package ready for pickup at a kiosk, its code covered and a QR code button after it">
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/qr-dark.png#gh-dark-mode-only" width="510" alt="A package ready for pickup at a kiosk, its code covered and a QR code button after it">

Some pickup points scan a QR code instead of having the code typed in. When the integration sends one for a package,
a button with a QR icon sits after the code. It opens the QR code large enough to scan off a phone's screen, on white
whatever the theme, with the code under it for a counter that types it in, the pickup point and the deadline. The close
button, Esc or a click outside it close it.

The button follows `pickup_code`. It is there with `always` and `toggle`, and with `toggle` the code in the list stays
covered while the QR code is open. With `hidden` there is no button either. Which packages get a QR code is up to the
integration, which knows which of its pickup points scan one.

### Layouts

`layout` chooses how much the card shows. `full`, the default, is everything above. The others are made for less
room, such as a dashboard looked at from a distance, and follow `direction`, `statuses` and `pickup_code` as `full`
does. Each of them leaves out of its editor the options it doesn't use, and those left in the YAML are not read.

<p>
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/overview-light.png#gh-light-mode-only" width="410" alt="The overview layout, two packages ready for pickup counted large with each one's pickup point, last day and code under it, and the packages as bars in two columns">
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/overview-dark.png#gh-dark-mode-only" width="410" alt="The overview layout, two packages ready for pickup counted large with each one's pickup point, last day and code under it, and the packages as bars in two columns">
</p>

**`overview`** says the most pressing thing large: how many packages are ready for pickup, else exceptions, else
packages being delivered today, else how many are on their way. One package to collect has its pickup point, last day
and code beside the count. Two or more each get a row of their own under it, and the card grows to fit them. Under
that, the packages are bars in two columns with their sender, steps and day, and **+n more** when they don't all fit.
When a bar is too narrow for its day, the day shortens to the clock time today or the date. With nothing to list, the card shows its
sensors as `full` does.

<p>
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/compact-light.png#gh-light-mode-only" width="410" alt="The compact layout, a row for each package with its icon, sender, steps and day, and a button for the code of the one ready for pickup">
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/compact-dark.png#gh-dark-mode-only" width="410" alt="The compact layout, a row for each package with its icon, sender, steps and day, and a button for the code of the one ready for pickup">
</p>

**`compact`** lists a row for each package, with its icon, sender, steps and day. A package to collect gets a button
that opens its QR code, its code or both, as `pickup_code` allows. With `max_events` or `max_sent_events` the packages
left out are counted on a last row. Without them the list scrolls past `list_rows` as in `full`.

<p>
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/line-light.png#gh-light-mode-only" width="410" alt="The line layout, one row saying one package is ready for pickup, and two on the way and one sent at its end">
<img src="https://raw.githubusercontent.com/jesmak/package-tracker-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="410" alt="The line layout, one row saying one package is ready for pickup, and two on the way and one sent at its end">
</p>

**`line`** is always one row. It says the most pressing thing in words and the rest in short at its end, exceptions
and a sensor that doesn't answer included. Where the words don't fit, the rest becomes icons with their counts, the sent
packages left out, and on the narrowest card it is left out altogether. It opens nothing.

### Size

Left to itself, the card is as tall as its packages, with its list up to `list_rows` rows of a sections view, six by
default, past which the list scrolls under the header. In a sections view it ends on a whole row, so the cards under it
stay on the rows, and the room that leaves goes to a list that scrolls.

Held to rows, by the layout tab of a sections view or by `rows` where there is none, the card is that tall whatever it
lists, and its list has the room left. `height` holds it in pixels instead. It can be held to 3 rows at the least,
which shows the header and the start of the first package. An edge with packages scrolled past it fades out, so it's
clear there's more.

The card is 12 columns wide by default and at most, and at least 9, or 6 with `layout: line`. It follows its own width rather than the column count, so it
works the same outside the sections view. The steps' line is one line at any width. The steps are segments that fill
it while there's room, dots on a narrower card, and on the narrowest the time shortens to the clock time for today or
the day and month for an earlier day. A shipment number keeps to one line beside the service's pill, cut short when it
doesn't fit, with the whole number in its tooltip. The lines under it are cut short too unless `wrap_text` is on, which
shows them in full at the cost of a taller card. A card held to rows keeps every text to one line, so its height never
depends on what it lists, and `wrap_text` has no say there.

## Examples

Packages from two accounts in one card, at most five incoming ones, with the codes revealed when clicked:

```yaml
type: custom:package-tracker-card
title: Packages
entity:
  - sensor.posti_matti_meikalainen_example_com
  - sensor.matkahuolto_matti_meikalainen_example_com
max_events: 5
pickup_code: toggle
```

A small card for a crowded dashboard, with only the status and where to pick the package up:

```yaml
type: custom:package-tracker-card
entity: sensor.posti_matti_meikalainen_example_com
height: 300
show_latest_event_message: false
show_latest_event_location: false
show_origin: false
```

A card of its own for the packages ready for pickup, opened only from their numbers:

```yaml
type: custom:package-tracker-card
title: Ready for pickup
entity: sensor.posti_matti_meikalainen_example_com
statuses: [5]
tracking_link: number
pickup_code: toggle
```

An overview for a dashboard looked at from a distance, with the codes shown:

```yaml
type: custom:package-tracker-card
entity:
  - sensor.posti_matti_meikalainen_example_com
  - sensor.matkahuolto_matti_meikalainen_example_com
layout: overview
pickup_code: always
```

To show the card only while something is on its way or waiting for pickup, use Home Assistant's own visibility
conditions. The tracking integrations count those packages in a sensor of their own, whose entity ID follows Home
Assistant's language. Unlike an empty list, this also hides the card while it still shows recently delivered packages.

```yaml
type: custom:package-tracker-card
entity: sensor.posti_matti_meikalainen_example_com
visibility:
  - condition: numeric_state
    entity: sensor.posti_matti_meikalainen_example_com_packages_on_the_way
    above: 0
```

## Upgrading from earlier versions

### From 2.x

A card with `height_mode`, `max_height`, `row_step` or `scroll_indicator` shows an error that names them until they are
removed.

- **`height_mode: max` with `max_height`** becomes `list_rows`, the list's greatest height in rows of 64 pixels. The
  card still follows its content.
- **`height_mode: fixed` with `height`** keeps its `height`, from 184 pixels up, once `height_mode` is removed. Rows in
  the layout tab of a sections view, or `rows` elsewhere, do the same in whole rows, where a row is 64 pixels less the
  last one's 8. A card that had `height: 312` is as tall with `rows: 5`. A `height` alone was already `fixed`, and
  carries over as it is.
- **`row_step`** has nothing in its place. The card ends on whole rows.
- **`scroll_indicator: fade`** becomes `hide_scrollbar: true`. The other two values have nothing in their place, as the
  list now always fades its edge and shows its scrollbar.

The progress bar is six steps, and its line never wraps. Dates and times are written in your language, with the clock
your Home Assistant profile is set to, rather than as 2026-12-08 09:14. The packages are rows with a rule between them
rather than boxes, and the **Incoming** and **Sent** labels are gone, a sent package's number being in a colour of its
own. A card with no `title` now shows **Packages**, in the dashboard's language. A space as its title shows none. The
title has an icon before it, the icon of the most pressing thing about the packages. Set `icon_mode: custom` without an
`icon` for none.

### From 1.x

Configurations carry over. The only things to know are these.

- `hide_when_nothing_to_show` is gone. The card ignores it and says there are no packages instead. To hide the card,
  use a visibility condition as in the [examples](#examples).
- `name`, from 1.x, is read as the title. The visual editor shows it in the title field and saves it as `title`.
- Clicking a package needs an integration version that gives `tracking_url`. With an older one the packages are
  listed as before but don't open anything.

## Data

The packages come from the tracking integrations the card is given. The card itself fetches nothing.

### The package format

The card lists the packages of every sensor it is given, from the sensor's `packages` attribute, a list with one
object per package. Only `shipment_number` and `status` are required. Anything else may be left out or `null`, and
the line that would show it is left out too.

A sensor may also have a `last_checked` attribute, the ISO 8601 time its integration last read the packages, whether
or not anything had changed. The card shows it when there is nothing to list.

| Key                  | Type   | What the card does with it                                                                                                                                                                     |
| -------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shipment_number`    | string | **Required.** Shown as the package's name                                                                                                                                                      |
| `status`             | number | **Required.** One of the statuses below. Sets the icon, the steps and the colour                                                                                                               |
| `direction`          | string | `outgoing` for a package the user sent. Anything else is incoming. Filters the list and sets its colour                                                                                        |
| `latest_event_date`  | string | When the status last changed, in ISO 8601. Shown with the status, and sorts the list                                                                                                           |
| `latest_event`       | string | What the carrier last said, in its own words                                                                                                                                                   |
| `latest_event_city`  | string | Where that happened                                                                                                                                                                            |
| `origin`             | string | Who sent it. `origin_city` stands in when there is no name                                                                                                                                     |
| `recipient`          | string | Who a package the user sent goes to. Shown in the sender's place                                                                                                                               |
| `origin_city`        | string | Where it was sent from                                                                                                                                                                         |
| `shipment_date`      | string | When it was sent, in ISO 8601. Shown after the sender                                                                                                                                          |
| `destination`        | string | Where it is going. `destination_city` stands in when there is no name                                                                                                                          |
| `destination_city`   | string | The city it is going to                                                                                                                                                                        |
| `estimated_delivery` | string | When it is expected, in ISO 8601. Shown until it can be picked up                                                                                                                              |
| `pickup_deadline`    | string | How long it is kept at the pickup point, in ISO 8601. Shown once it can be picked up                                                                                                           |
| `pickup_point`       | object | Where it is picked up. `name` and `city` replace the destination, and `compartment`, the door, goes with the code. A `compartment` without a code is a counter shelf, shown beside the QR code |
| `pickup_code`        | string | The code that collects it. Shown only as `pickup_code` allows                                                                                                                                  |
| `pickup_qr`          | string | What a QR code for the pickup point holds, opened from its button. Shown only as `pickup_code` allows                                                                                          |
| `weight`             | number | Kilograms, with `show_details`                                                                                                                                                                 |
| `package_count`      | number | How many parcels the shipment has, with `show_details`                                                                                                                                         |
| `source`             | string | The service it came from, shown as a chip                                                                                                                                                      |
| `tracking_url`       | string | The carrier's page for the package, opened when it is clicked. Only `http` and `https` open                                                                                                    |

The statuses:

| `status` | Meaning                 | `status` | Meaning            |
| -------- | ----------------------- | -------- | ------------------ |
| `0`      | Delivered               | `4`      | Being delivered    |
| `1`      | Waiting                 | `5`      | Ready for pickup   |
| `2`      | Received by the carrier | `6`      | Returned to sender |
| `3`      | In transit              | `7`      | Exception          |

Delivered and returned packages are finished, and sort below the rest. A date without a time is shown as that day.

The card is forgiving about what it is given. An entry without a `shipment_number` or a `status` is left out, with a
warning in the browser's console. A field of the wrong type is left out too, except that a `pickup_code`, a
`pickup_qr` or a `compartment` written as a number is taken as text. A status written as text is read as a number, and a status the
card doesn't know is shown as an exception. A package that two sensors both list is shown once, as the one that moved
last. An integration that needs more of its own can add keys, and the card ignores what it doesn't know.

```json
{
  "shipment_number": "JJFI12345678901234567",
  "status": 5,
  "latest_event_date": "2026-09-16T08:30:00+00:00",
  "latest_event": "The shipment is ready for pickup",
  "origin": "Example Shop",
  "destination_city": "TAMPERE",
  "pickup_deadline": "2026-09-30T21:00:00+00:00",
  "pickup_point": { "name": "Example parcel locker", "city": "TAMPERE", "compartment": "17" },
  "pickup_code": "12345678",
  "source": "Example Carrier",
  "tracking_url": "https://carrier.example.com/track/JJFI12345678901234567"
}
```

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language. A text left out falls back to English.

| Language | State      |
| -------- | ---------- |
| English  | Up to date |
| Finnish  | Up to date |

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/package-tracker-card.js`, which
is the file the Marketplace installs and is committed to the repository. The screenshots above come from `docs/screenshots.json`,
whose packages are made up.

| Path                          | What it contains                                       |
| ----------------------------- | ------------------------------------------------------ |
| `src/package-tracker-card.ts` | The card itself                                        |
| `src/editor.ts`               | The visual editor                                      |
| `src/packages.ts`             | Reading, checking, sorting and formatting the packages |
| `src/qr.ts`                   | Drawing the QR code                                    |
| `src/localize/languages/`     | The card's texts, one JSON file per language           |
| `tests/`                      | Tests, run with vitest                                 |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## Thanks

The QR codes are drawn with [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase,
which is bundled into the card under the MIT license, see [LICENSE-qrcode-generator](LICENSE-qrcode-generator).

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/package-tracker-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/package-tracker-card?style=for-the-badge
[releases]: https://github.com/jesmak/package-tracker-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/package-tracker-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=package-tracker-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/package-tracker-card.svg?style=for-the-badge
