#!/bin/sh
# Сборка: build.sh <main-dir portablemc с neoforge 21.1.266> <папка с jar'ами create, create-aeronautics-bundled, sable, CreateNumismatics, createdeliveryrequired, kubejs-neoforge, create_cultivation, SereneSeasons, Northstar> → mods/mcpack-fixes-1.3.16.jar
set -e
cd "$(dirname "$0")"
L="$1/libraries"
rm -rf build; mkdir -p build/classes build/jars
for j in "$2"/create-1.21.1-*.jar "$2"/create-aeronautics-bundled-*.jar "$2"/sable-neoforge-*.jar "$1"/libraries/net/neoforged/neoforge/21.1.266/neoforge-21.1.266-universal.jar; do unzip -qoj "$j" 'META-INF/jarjar/*.jar' -d build/jars; done
CP=$(find "$L" -name '*.jar' ! -name '*slim*' | grep -vE '/client-1.21.1-[0-9.]+-extra' | sort -r | tr '\n' ':')
CP="$(ls "$2"/create-1.21.1-*.jar "$2"/CreateNumismatics-*.jar "$2"/createdeliveryrequired-*.jar "$2"/kubejs-neoforge-*.jar "$2"/create_cultivation-*.jar "$2"/SereneSeasons-*.jar "$2"/Northstar-*.jar "$2"/create-1.21.1-*.jar | tr '\n' ':')$CP"
CP="$L/net/neoforged/neoforge/21.1.266/neoforge-21.1.266-client.jar:$(ls build/jars/*.jar | tr '\n' ':')$CP"
javac --release 21 -proc:none -nowarn -cp "$CP" -d build/classes $(find src -name '*.java')
cp -r res/* build/classes/
jar cf ../../mods/mcpack-fixes-1.3.16.jar -C build/classes .
rm -rf build
