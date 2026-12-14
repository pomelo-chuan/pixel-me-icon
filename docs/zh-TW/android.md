# Android 使用 VectorDrawable

本專案在 `dist/android/res/drawable/` 中提供 470 個可著色的 XML Drawable 資源。每個資源皆為 16dp 固有尺寸與 16×16 viewport。原生 `VectorDrawable` 最低支援 Android 5.0（API 21）；實際最低 SDK 版本仍取決於你所使用的 Compose 與 AndroidX 依賴。

## 將資源加入應用程式

從 [GitHub Releases](https://github.com/pomelo-chuan/pixel-me-icon/releases) 下載資源 ZIP，將 `res/drawable/` 中需要的 XML 檔案複製到 `app/src/main/res/drawable/`。若需要完整圖示庫，也可以將發行的 AAR 放入 `app/libs/`，並在應用程式模組的 `build.gradle.kts` 的 `dependencies` 中加入以下相依項目。

```kotlin
implementation(files("libs/pixel-me-icon-android-1.1.1.aar"))
```

## 從原始碼建置

請使用本專案的原始碼檢出目錄。若缺少產出目錄，請使用 Node.js 20 或以上版本在專案根目錄執行 `npm ci` 與 `npm run build`。Android 發行物本身即為純資源檔，不一定需要 Maven 依賴或 AAR。

請從以下三種方式中擇一採用（範例皆假設 Pixel Me Icon 與你的 Android 專案位於同層目錄）：

### 建置本地 Android 函式庫（AAR）

選用的 Gradle 子專案可直接打包已產生的資源。需要 JDK 17、Gradle 8.10.2、Android SDK Platform 35 與 Build Tools 35.0.0。設定 `ANDROID_HOME` 指向 SDK 根目錄後，於 Pixel Me Icon 目錄執行：

```sh
npm ci
npm run build
npm run test:android
gradle -p tools/android publishReleasePublicationToLocalBuildRepository
```

資源測試會使用 AAPT2 編譯並連結每一個 Drawable，並驗證產生的資源表。若使用獨立工具路徑，可設定 `AAPT2` 與 `ANDROID_JAR` 環境變數。

Gradle 會在 `tools/android/build/outputs/aar/` 產出 Release AAR，並將本地 Maven 儲存庫寫入 `tools/android/build/repository/`（僅寫入本地檔案）。要引用該儲存庫，請於目標專案的 `settings.gradle.kts` 的 `dependencyResolutionManagement.repositories` 區塊加入：

```kotlin
maven { url = uri("../pixel-me-icon/tools/android/build/repository") }
```

在 App 模組中加入依賴，並與專案 `package.json` 的版本一致：

```kotlin
dependencies {
    implementation("io.github.pomelochuan:pixel-me-icon:1.1.1")
}
```

函式庫命名空間為 `io.github.pomelochuan.pixelmeicon`。若專案啟用非傳遞資源類別（non-transitive R classes），在 Kotlin 中請使用 `import io.github.pomelochuan.pixelmeicon.R as PixelMeIconR` 與 `PixelMeIconR.drawable.pixel_me_icon_home`。Layout XML 仍可直接使用 `@drawable/pixel_me_icon_home`。

### 僅複製需要的 Drawable

在 Android 專案根目錄執行以下指令，即可複製範例所需的兩個圖示：

```sh
mkdir -p app/src/main/res/drawable
cp ../pixel-me-icon/dist/android/res/drawable/pixel_me_icon_home.xml app/src/main/res/drawable/
cp ../pixel-me-icon/dist/android/res/drawable/pixel_me_icon_smooth_home.xml app/src/main/res/drawable/
```

升級版本時重複複製即可。若要包含全部圖示，直接複製同目錄下所有 `pixel_me_icon_*.xml` 檔案。

### 直接連結完整資源目錄

在 App 模組的 `build.gradle.kts` 中加入資源根目錄並同步 Gradle，同時確保 CI 環境也能存取同一份專案目錄：

```kotlin
android {
    sourceSets["main"].res.srcDir(rootProject.file("../pixel-me-icon/dist/android/res"))
}
```

請指向 `drawable` 的上一層目錄 `res`，並移除先前手動複製進專案的同名圖示，避免資源重複衝突。

## Android Views

在 `res/values/strings.xml` 的 `<resources>` 內宣告在地化標籤：

```xml
<string name="home">Home</string>
```

在版面配置中直接引用產生的 Drawable：

```xml
<ImageView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="32dp"
    android:layout_height="32dp"
    android:src="@drawable/pixel_me_icon_home"
    android:tint="?android:attr/textColorPrimary"
    android:contentDescription="@string/home" />
```

若圖示旁已有可見文字且僅作裝飾用途，請設定 `android:contentDescription="@null"`。

## Jetpack Compose

在 Material 3 應用程式中，若 Composable 位於命名空間之外，請匯入應用程式的 `R` 類別，並透過 `painterResource` 使用同一份 Drawable：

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

裝飾性圖示請設定 `contentDescription = null`。透過 View 或 Composable 套用著色，即可讓同一份圖示自動適配淺色與深色主題。

## 資源命名規則

從 `src/icons/` 中的 kebab-case 圖示名稱出發，將連字號改為底線並加上前綴 `pixel_me_icon_` 或 `pixel_me_icon_smooth_`。例如 `chevron-down` 對應 `R.drawable.pixel_me_icon_chevron_down` 或 `R.drawable.pixel_me_icon_smooth_chevron_down`。若找不到資源 ID，請檢查已複製檔案或資源根目錄設定後重新建置應用程式。
