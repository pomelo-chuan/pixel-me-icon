# Android with VectorDrawable

The repository ships 332 tintable XML drawables in `dist/android/res/drawable/`. Each has a 16dp intrinsic size and a 16×16 viewport. Native `VectorDrawable` starts at Android 5.0 (API 21). Your Compose and AndroidX dependencies may require a higher minimum SDK.

## Add resources to the app

Use a repository checkout. If the generated directory is missing, run `npm run build` in the checkout with Node.js 20 or later. The Android distribution consists of resource files. No Maven dependency or AAR is required.

Choose **one** of these approaches. The examples assume the Pixel Icon checkout and your Android project are siblings.

### Copy selected drawables

Run these commands from the Android project root to include both examples below.

```sh
mkdir -p app/src/main/res/drawable
cp ../pixel-icon/dist/android/res/drawable/pi_pixel_home.xml app/src/main/res/drawable/
cp ../pixel-icon/dist/android/res/drawable/pi_smooth_home.xml app/src/main/res/drawable/
```

Repeat the copy when upgrading. To include all icons, copy the `pi_*.xml` files from the same directory.

### Link the full resource directory

Add the resource root in the app module's `build.gradle.kts`, then sync Gradle. Make the same checkout available in CI.

```kotlin
android {
    sourceSets["main"].res.srcDir(rootProject.file("../pixel-icon/dist/android/res"))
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
    android:src="@drawable/pi_pixel_home"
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
        painter = painterResource(R.drawable.pi_smooth_home),
        contentDescription = stringResource(R.string.home),
        modifier = Modifier.size(16.dp),
        tint = MaterialTheme.colorScheme.primary,
    )
}
```

Use `contentDescription = null` for decorative icons. Apply tint through the view or composable so the same asset can adapt to light and dark themes.

## Resource names

Start with a [catalog name](catalog.md), replace hyphens with underscores and prepend `pi_pixel_` or `pi_smooth_`. For example, `chevron-down` becomes `R.drawable.pi_pixel_chevron_down` or `R.drawable.pi_smooth_chevron_down`. If an ID is missing, check the selected files or resource root and rebuild the app.
