package ru.oleg.fixes;

/** До эпохи 5 игрокам нельзя ставить хром. Открывает kubejs/server_scripts/chromeware_gate.js. */
public final class ChromeGate {
    private static volatile boolean open = false;

    private ChromeGate() {}

    public static void setOpen(boolean value) { open = value; }

    public static boolean isOpen() { return open; }
}
