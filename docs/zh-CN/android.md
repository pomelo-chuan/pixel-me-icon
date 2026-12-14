# 在 Android 中使用 VectorDrawable

`dist/android/res/drawable/` 包含 470 个可着色的 XML 资源。每个图标的固有尺寸为 16dp × 16dp，视口为 16×16。Android 5.0（API 21）起原生支持 `VectorDrawable`。Compose 和 AndroidX 依赖可能要求更高的最低 SDK 版本。

## 将资源添加到应用

从 [GitHub Releases](https://github.com/pomelo-chuan/pixel-me-icon/releases) 下载资源 ZIP，将 `res/drawable/` 中需要的 XML 文件复制到 `app/src/main/res/drawable/`。如果需要完整图标库，也可以将发布的 AAR 放入 `app/libs/`，并在应用模块的 `build.gradle.kts` 的 `dependencies` 中添加以下依赖。

```kotlin
implementation(files("libs/pixel-me-icon-android-1.1.1.aar"))
```

## 从源码构建

如果本地仓库缺少生成的资源目录，请使用 Node.js 20 或更高版本，在仓库根目录依次运行 `npm ci` 和 `npm run build`。

以下三种方式任选一种。示例假设 Pixel Me Icon 仓库与 Android 项目位于同一父目录。

### 构建 Android 库

Gradle 子项目直接使用生成的资源。准备好 JDK 17、Gradle 8.10.2、Android SDK Platform 35 和 Build Tools 35.0.0，将 `ANDROID_HOME` 指向 SDK 根目录，然后在 Pixel Me Icon 仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm run test:android
gradle -p tools/android publishReleasePublicationToLocalBuildRepository
```

资源测试使用 AAPT2 编译和链接所有图标，并检查生成的资源表。使用独立工具时，可以将 `AAPT2` 和 `ANDROID_JAR` 分别设为对应的文件路径。

Gradle 将发布版 AAR 写入 `tools/android/build/outputs/aar/`，并在 `tools/android/build/repository/` 生成本地 Maven 仓库。要使用该仓库，请在 Android 项目 `settings.gradle.kts` 的 `dependencyResolutionManagement.repositories` 中添加以下配置。

```kotlin
maven { url = uri("../pixel-me-icon/tools/android/build/repository") }
```

在应用模块中添加依赖，版本号应与本仓库的 `package.json` 一致。

```kotlin
dependencies {
    implementation("io.github.pomelochuan:pixel-me-icon:1.1.1")
}
```

库的命名空间为 `io.github.pomelochuan.pixelmeicon`。如果启用了非传递式 R 类，请在 Kotlin 中使用 `import io.github.pomelochuan.pixelmeicon.R as PixelMeIconR`，然后通过 `PixelMeIconR.drawable.pixel_me_icon_home` 引用图标。XML 布局中仍可使用 `@drawable/pixel_me_icon_home`。

### 按需复制图标

在 Android 项目根目录运行以下命令，复制下方示例用到的两个图标。

```sh
mkdir -p app/src/main/res/drawable
cp ../pixel-me-icon/dist/android/res/drawable/pixel_me_icon_home.xml app/src/main/res/drawable/
cp ../pixel-me-icon/dist/android/res/drawable/pixel_me_icon_smooth_home.xml app/src/main/res/drawable/
```

升级时重新复制所需文件。如需全部图标，复制同一目录下的所有 `pixel_me_icon_*.xml` 文件即可。

### 引用整个资源目录

在应用模块的 `build.gradle.kts` 中添加资源根目录，然后同步 Gradle。确保 CI 环境也能访问相同路径下的仓库。

```kotlin
android {
    sourceSets["main"].res.srcDir(rootProject.file("../pixel-me-icon/dist/android/res"))
}
```

资源根目录应指向 `drawable` 的上一级目录 `res`。如果之前手动复制过同名图标，请从应用的资源目录中移除这些副本，以免资源冲突。

## Android Views

在 `res/values/strings.xml` 的 `<resources>` 中声明本地化标签。

```xml
<string name="home">Home</string>
```

在布局中直接引用图标。

```xml
<ImageView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="32dp"
    android:layout_height="32dp"
    android:src="@drawable/pixel_me_icon_home"
    android:tint="?android:attr/textColorPrimary"
    android:contentDescription="@string/home" />
```

如果旁边已有文字说明，图标只起装饰作用，请设置 `android:contentDescription="@null"`。

## Jetpack Compose

在 Material 3 应用中，用 `painterResource` 加载同一套资源。如果可组合函数位于应用命名空间之外，请导入应用的 `R` 类。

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

装饰性图标使用 `contentDescription = null`。在视图或可组合函数中设置 `tint`，同一份图标即可适配浅色和深色主题。

## 资源命名规则

将 `src/icons/` 中图标名的连字符替换为下划线，再加上 `pixel_me_icon_` 或 `pixel_me_icon_smooth_` 前缀。例如 `chevron-down` 对应 `R.drawable.pixel_me_icon_chevron_down` 或 `R.drawable.pixel_me_icon_smooth_chevron_down`。如果找不到资源 ID，请检查复制的文件或资源根目录设置，然后重新构建应用。
