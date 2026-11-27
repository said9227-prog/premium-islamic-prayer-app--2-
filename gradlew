#!/bin/sh
##############################################################################
# Gradle start up script for UN*X — self-healing wrapper bootstrap.
# If gradle-wrapper.jar is missing (e.g. dropped by a web upload), it is
# downloaded from the official Gradle v8.7.0 tag before launching.
##############################################################################
APP_HOME=$(cd "${0%/*}" >/dev/null 2>&1 && pwd)
WRAPPER_DIR="$APP_HOME/gradle/wrapper"
CLASSPATH="$WRAPPER_DIR/gradle-wrapper.jar"
WRAPPER_URL_1="https://raw.githubusercontent.com/gradle/gradle/v8.7.0/gradle/wrapper/gradle-wrapper.jar"
WRAPPER_URL_2="https://github.com/gradle/gradle/raw/v8.7.0/gradle/wrapper/gradle-wrapper.jar"

if [ ! -f "$CLASSPATH" ]; then
  echo "Gradle wrapper jar missing — downloading official Gradle 8.7 wrapper..."
  mkdir -p "$WRAPPER_DIR"
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL --retry 3 -o "$CLASSPATH" "$WRAPPER_URL_1" || curl -fsSL --retry 3 -o "$CLASSPATH" "$WRAPPER_URL_2"
  elif command -v wget >/dev/null 2>&1; then
    wget -q -O "$CLASSPATH" "$WRAPPER_URL_1" || wget -q -O "$CLASSPATH" "$WRAPPER_URL_2"
  else
    echo "ERROR: need curl or wget to bootstrap the Gradle wrapper." >&2
    exit 1
  fi
fi

if [ ! -f "$CLASSPATH" ]; then
  echo "ERROR: Gradle wrapper jar not found at $CLASSPATH" >&2
  exit 1
fi

if [ -n "$JAVA_HOME" ]; then
  JAVACMD="$JAVA_HOME/bin/java"
else
  JAVACMD="java"
fi

exec "$JAVACMD" -classpath "$CLASSPATH" org.gradle.wrapper.GradleWrapperMain "$@"
