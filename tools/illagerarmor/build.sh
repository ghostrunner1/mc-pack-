#!/bin/sh
# Сборка: build.sh <main-dir portablemc с установленным neoforge 21.1.266> → build/mcpack-illagerarmor-1.0.0.jar
set -e
cd "$(dirname "$0")"
L="$1/libraries"
CP=$(find "$L" -name '*.jar' ! -name '*slim*' | grep -vE '/client-1.21.1-[0-9.]+-extra' | sort -r | tr '\n' ':')
CP="$L/net/neoforged/neoforge/21.1.266/neoforge-21.1.266-client.jar:$CP"
rm -rf build; mkdir -p build/classes
javac --release 21 -proc:none -nowarn -cp "$CP" -d build/classes $(find src -name '*.java')
cp -r res/* build/classes/
(cd build/classes && jar cf ../mcpack-illagerarmor-1.0.0.jar .)
ls -la build/*.jar
