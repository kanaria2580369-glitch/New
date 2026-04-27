# CharCounter — Real-time Character Counter for Adobe InDesign

A native C++ plug-in that adds a floating panel under **Window → Character
Counter** showing live character / word counts as you type.

## Features

- Real-time updates driven by `ITextModel` observers (no timers, no polling).
- Three counting scopes: current selection, active story, whole document.
- Toggle to include or exclude whitespace from the character count.
- Coalesced refresh on InDesign's idle queue, so even bulk edits cause at most
  one panel redraw per ~50 ms.

## Repository layout

```
CharCounter/
├── source/                       C++ source + private headers
│   ├── CharCounterID.h           Plug-in / class / interface IDs
│   ├── CharCounterMessages.h     Custom Subject change-message IDs
│   ├── CharCounterPluginVersion.h
│   ├── ICharCounterCountUtils.h  Public counting interface
│   ├── CharCounterCountUtils.cpp Counting logic
│   ├── CharCounterTextObserver.cpp  ITextModel + ISelectionManager observer
│   ├── CharCounterPanelObserver.cpp Panel-side observer / renderer
│   ├── CharCounterDocResponder.cpp  Re-attach observer per document
│   └── CharCounterActionComponent.cpp  Window / About menu commands
├── resource/                     ODFRC resource scripts (.fr)
│   ├── CharCounter.fr            Plug-in descriptor + class manifest
│   ├── CharCounterPanel.fr       Panel widget tree
│   └── CharCounterStrings.fr     en_US string table
└── build/
    ├── mac/CharCounter.xcconfig  Xcode build settings
    ├── mac/build.sh              CLI wrapper around xcodebuild
    └── win/CharCounter.vcxproj   Visual Studio 2022 project
```

## Prerequisites

You **must** have the Adobe InDesign SDK installed locally. Adobe distributes
the headers and import libraries (`PublicLib.lib`, `SDKLib.lib`,
`InDesignModel.framework`, etc.) under their own license, so they cannot be
redistributed here.

| Platform | Toolchain                        | SDK target              |
|----------|----------------------------------|-------------------------|
| macOS    | Xcode 14+, command-line tools    | InDesign 2024 SDK (arm64 + x86_64) |
| Windows  | Visual Studio 2022, MSBuild      | InDesign 2024 SDK (x64)            |

Set `SDK_ROOT` to the directory that contains `source/`, `build/`, and
`external/` from the SDK download.

## Building on macOS

```bash
export SDK_ROOT=/path/to/adobe-indesign-sdk
cd CharCounter/build/mac

# 1. Copy the SDK's BasicPanel project as a starting point:
cp -R "$SDK_ROOT/build/mac/prj/BasicPanel.xcodeproj" CharCounter.xcodeproj

# 2. Open CharCounter.xcodeproj in Xcode and:
#    - Replace the BasicPanel sources with the files in CharCounter/source.
#    - Replace the .fr files with those in CharCounter/resource.
#    - In Build Settings, set "Based On Configuration File" to
#      CharCounter.xcconfig for both Debug and Release.
#    - Rename the target/scheme to CharCounter, and the bundle ID to a
#      reverse-DNS string under your control.

# 3. Build (the helper script just wraps xcodebuild):
./build.sh
```

The output `CharCounter.InDesignPlugin` bundle should be copied to:

```
/Applications/Adobe InDesign 2024/Plug-Ins/
```

## Building on Windows

```cmd
set SDK_ROOT=C:\indesign-sdk
cd CharCounter\build\win
msbuild CharCounter.vcxproj /p:Configuration=Release /p:Platform=x64
```

The output `CharCounter.apln` should be copied to:

```
C:\Program Files\Adobe\Adobe InDesign 2024\Plug-Ins\
```

## Installing

1. Quit InDesign.
2. Drop the built artefact (`CharCounter.InDesignPlugin` on macOS,
   `CharCounter.apln` on Windows) into the application's `Plug-Ins` folder.
3. Re-launch InDesign.
4. Open **Window → Character Counter** to show the panel.

Because this plug-in is unsigned, InDesign will prompt the first time it loads
the plug-in. If you ship it widely, sign with an Adobe Plug-in Code Signing
certificate.

## How it works

```
+-------------------+   afterOpenDoc /         +-------------------------+
|  Document signal  |── docBecomeActive ────▶ | CharCounterDocResponder |
+-------------------+                          +-------------------------+
                                                          │ creates
                                                          ▼
                                          +-------------------------------+
                                          |  CharCounterTextObserver      |
                                          |  attached to every story's    |
                                          |  ITextModel + ISelectionMgr   |
                                          +-------------------------------+
                                                          │ kReplaceTextCmdBoss …
                                                          ▼
                                          +-------------------------------+
                                          |  IIdleTaskMgr (50ms debounce) |
                                          +-------------------------------+
                                                          │ kCharCounterRefreshMsg
                                                          ▼
                                          +-------------------------------+
                                          |  CharCounterPanelObserver     |
                                          |  → ICharCounterCountUtils     |
                                          |  → ITextControlData::SetString|
                                          +-------------------------------+
```

`ICharCounterCountUtils` walks the active document's stories with `TextIterator`
and tallies characters / words while skipping table sentinels. The panel
observer formats the result and writes it into the static-text widgets.

## License

Source files in this repository are licensed under the MIT License. The Adobe
InDesign SDK headers and libraries that this code links against are governed
by Adobe's developer license; you must download them separately.
