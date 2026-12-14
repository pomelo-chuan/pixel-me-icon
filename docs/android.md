# Android with VectorDrawable

The repository ships 470 tintable XML drawables in `dist/android/res/drawable/`. Each has a 16dp intrinsic size and a 16×16 viewport. Native `VectorDrawable` starts at Android 5.0 (API 21). Your Compose and AndroidX dependencies may require a higher minimum SDK.

## Add resources to the app

Download the resource ZIP from [GitHub Releases](https://github.com/pomelo-chuan/pixel-me-icon/releases) and copy the XML files you need from `res/drawable/` into `app/src/main/res/drawable/`. To use the full library, place the release AAR in `app/libs/` instead and add this line to the app module’s `dependencies` block in `build.gradle.kts`.

```kotlin
implementation(files("libs/pixel-me-icon-android-1.1.1.aar"))
```

## Build from source

Use a repository checkout. If the generated directory is missing, run `npm ci` followed by `npm run build` in the checkout with Node.js 20 or later. The Android distribution consists of resource files. No Maven dependency or AAR is required.

Choose **one** of these approaches. The examples assume the Pixel Me Icon checkout and your Android project are siblings.

### Build an Android library

The optional Gradle project uses the generated resources directly. Use JDK 17, Gradle 8.10.2, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` to the SDK root and run these commands from the Pixel Me Icon checkout.

```sh
npm ci
npm run build
npm run test:android
gradle -p tools/android publishReleasePublicationToLocalBuildRepository
```

The resource test compiles and links every drawable with AAPT2 and checks the resulting resource table. To use standalone tools, set `AAPT2` and `ANDROID_JAR` to their file paths.

Gradle builds the release AAR under `tools/android/build/outputs/aar/` and writes the Maven repository to `tools/android/build/repository/`. This task only writes local files. To use that repository, add it inside the consuming project's `dependencyResolutionManagement.repositories` block in `settings.gradle.kts`.

```kotlin
maven { url = uri("../pixel-me-icon/tools/android/build/repository") }
```

Add the dependency in the app module and match the checkout's `package.json` version.

```kotlin
dependencies {
    implementation("io.github.pomelochuan:pixel-me-icon:1.1.1")
}
```

The library namespace is `io.github.pomelochuan.pixelmeicon`. Use `import io.github.pomelochuan.pixelmeicon.R as PixelMeIconR` and `PixelMeIconR.drawable.pixel_me_icon_home` in Kotlin when using non-transitive resource classes. Layout XML still uses `@drawable/pixel_me_icon_home`.

### Copy selected drawables

Run these commands from the Android project root to include both examples below.

```sh
mkdir -p app/src/main/res/drawable
cp ../pixel-me-icon/dist/android/res/drawable/pixel_me_icon_home.xml app/src/main/res/drawable/
cp ../pixel-me-icon/dist/android/res/drawable/pixel_me_icon_smooth_home.xml app/src/main/res/drawable/
```

Repeat the copy when upgrading. To include all icons, copy the `pixel_me_icon_*.xml` files from the same directory.

### Link the full resource directory

Add the resource root in the app module's `build.gradle.kts`, then sync Gradle. Make the same checkout available in CI.

```kotlin
android {
    sourceSets["main"].res.srcDir(rootProject.file("../pixel-me-icon/dist/android/res"))
}
```

Point Gradle at `res`, one level above `drawable`. Avoid duplicate resources by removing any previously copied icons from your app's source set.

## Android Views

Declare a localized label in `res/values/strings.xml` inside `<resources>`.

```xml
<string name="home">Home</string>
```

Use the generated drawable directly in a layout.

```xml
<ImageView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="32dp"
    android:layout_height="32dp"
    android:src="@drawable/pixel_me_icon_home"
    android:tint="?android:attr/textColorPrimary"
    android:contentDescription="@string/home" />
```

For a decorative icon next to a visible label, set `android:contentDescription="@null"`.

## Jetpack Compose

In a Material 3 app, import your app's `R` class if the composable lives outside its namespace. The same drawables work with `painterResource`.

```kotlin
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp

@Composable
fun HomeIcon() {
    Icon(
        painter = painterResource(R.drawable.pixel_me_icon_smooth_home),
        contentDescription = stringResource(R.string.home),
        modifier = Modifier.size(16.dp),
        tint = MaterialTheme.colorScheme.primary,
    )
}
```

Use `contentDescription = null` for decorative icons. Apply tint through the view or composable so the same asset can adapt to light and dark themes.

## Resource names

Start with a kebab-case icon name from `src/icons/`, replace hyphens with underscores and prepend `pixel_me_icon_` or `pixel_me_icon_smooth_`. For example, `chevron-down` becomes `R.drawable.pixel_me_icon_chevron_down` or `R.drawable.pixel_me_icon_smooth_chevron_down`. If an ID is missing, check the selected files or resource root and rebuild the app.
