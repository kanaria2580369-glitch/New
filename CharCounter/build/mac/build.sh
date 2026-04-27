#!/bin/bash
# Convenience wrapper that compiles the CharCounter plug-in on macOS.
#
# Prerequisites:
#   - Xcode 14+ with command-line tools installed.
#   - The Adobe InDesign SDK extracted somewhere on disk; export the path:
#       export SDK_ROOT=/path/to/adobe-indesign-sdk
#   - A copy of the SDK's "BasicPanel" Xcode project that has been retargeted
#     against this directory's source files (or hand-roll a project that
#     imports CharCounter.xcconfig). Adobe does not redistribute SDK headers
#     so we cannot ship the project file here.

set -euo pipefail

if [[ -z "${SDK_ROOT:-}" ]]; then
    echo "error: SDK_ROOT must point to the InDesign SDK root" >&2
    exit 1
fi

PROJECT="${PROJECT:-CharCounter.xcodeproj}"
CONFIG="${CONFIG:-Release}"

if [[ ! -d "$PROJECT" ]]; then
    cat >&2 <<MSG
error: $PROJECT not found.
       Copy build/mac/CharCounter.xcconfig into a fresh Xcode project that
       targets the .cpp/.fr files in CharCounter/source and CharCounter/resource,
       then rerun this script.
MSG
    exit 1
fi

xcodebuild \
    -project "$PROJECT" \
    -configuration "$CONFIG" \
    SDK_ROOT="$SDK_ROOT" \
    build
