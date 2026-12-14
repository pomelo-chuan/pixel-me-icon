# Android での VectorDrawable 利用

本リポジトリは `dist/android/res/drawable/` に色変更可能な 470 個の XML Drawable を同梱しています。各リソースは固有サイズ 16dp、16×16 viewport で定義されています。ネイティブの `VectorDrawable` は Android 5.0（API 21）以降に対応します（Compose や AndroidX 依存により必要な最小 SDK は高くなる場合があります）。

## アプリへリソースを追加する

[GitHub Releases](https://github.com/pomelo-chuan/pixel-me-icon/releases) からリソース ZIP をダウンロードし、`res/drawable/` から必要な XML ファイルを `app/src/main/res/drawable/` にコピーします。すべてのアイコンを使う場合は、代わりに配布版の AAR を `app/libs/` に置き、アプリモジュールの `build.gradle.kts` の `dependencies` に次の行を追加します。

```kotlin
implementation(files("libs/pixel-me-icon-android-1.2.0.aar"))
```

## ソースからビルドする

本リポジトリのチェックアウトを使用してください。生成ディレクトリが存在しない場合は、Node.js 20 以降で `npm ci` と `npm run build` を実行します。Android 向けの配布物は純粋なリソースファイルであり、Maven 依存や AAR は必須ではありません。

以下の 3 つの方法から **いずれか 1 つ** を選んでください（例では Pixel Me Icon と Android プロジェクトが同じ親ディレクトリにある構成を想定しています）。

### ローカル Android ライブラリ（AAR）をビルドする

付属の Gradle プロジェクトを使って生成済みリソースを直接パッケージ化できます。JDK 17、Gradle 8.10.2、Android SDK Platform 35、Build Tools 35.0.0 が必要です。`ANDROID_HOME` を設定し、Pixel Me Icon のルートで以下を実行します。

```sh
npm ci
npm run build
npm run test:android
gradle -p tools/android publishReleasePublicationToLocalBuildRepository
```

リソーステストでは AAPT2 を使って全 Drawable をコンパイル・リンクし、リソーステーブルを検証します。スタンドアロンのツールを使う場合は `AAPT2` と `ANDROID_JAR` にファイルパスを指定してください。

Gradle は `tools/android/build/outputs/aar/` にリリース AAR を生成し、`tools/android/build/repository/` にローカル Maven リポジトリを書き出します（ローカル出力のみ）。これを利用するには、アプリ側の `settings.gradle.kts` 内 `dependencyResolutionManagement.repositories` ブロックに以下を追加します。

```kotlin
maven { url = uri("../pixel-me-icon/tools/android/build/repository") }
```

アプリモジュールで `package.json` と同じバージョンの依存を追加します。

```kotlin
dependencies {
    implementation("io.github.pomelochuan:pixel-me-icon:1.2.0")
}
```

ライブラリの名前空間は `io.github.pomelochuan.pixelmeicon` です。非推移的リソースクラス（non-transitive R classes）を有効にしている場合、Kotlin では `import io.github.pomelochuan.pixelmeicon.R as PixelMeIconR` と `PixelMeIconR.drawable.pixel_me_icon_home` を使用します。レイアウト XML ではそのまま `@drawable/pixel_me_icon_home` を参照できます。

### 必要な Drawable のみコピーする

Android プロジェクトのルートで以下を実行すると、例で使用する 2 つのアイコンを取り込めます。

```sh
mkdir -p app/src/main/res/drawable
cp ../pixel-me-icon/dist/android/res/drawable/pixel_me_icon_home.xml app/src/main/res/drawable/
cp ../pixel-me-icon/dist/android/res/drawable/pixel_me_icon_smooth_home.xml app/src/main/res/drawable/
```

アップデート時は再度コピーしてください。全アイコンを取り込む場合は、同ディレクトリからすべての `pixel_me_icon_*.xml` をコピーします。

### リソースディレクトリ全体をリンクする

アプリモジュールの `build.gradle.kts` にリソースルートを追加して Gradle を同期します。CI でも同じチェックアウトを参照できるようにしてください。

```kotlin
android {
    sourceSets["main"].res.srcDir(rootProject.file("../pixel-me-icon/dist/android/res"))
}
```

`drawable` の 1 階層上の `res` を指定してください。重複エラーを防ぐため、以前に手動コピーした同名ファイルがあれば削除します。

## Android Views

`res/values/strings.xml` の `<resources>` 内にローカライズ済みラベルを定義します。

```xml
<string name="home">Home</string>
```

レイアウト XML から生成済み Drawable をそのまま参照します。

```xml
<ImageView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="32dp"
    android:layout_height="32dp"
    android:src="@drawable/pixel_me_icon_home"
    android:tint="?android:attr/textColorPrimary"
    android:contentDescription="@string/home" />
```

隣にラベルが表示される装飾アイコンの場合は `android:contentDescription="@null"` を設定してください。

## Jetpack Compose

Material 3 アプリで Composable が別名前空間にある場合はアプリの `R` クラスをインポートし、`painterResource` で同じ Drawable を読み込みます。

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

装飾用途では `contentDescription = null` とします。View や Composable 側で tint を適用することで、ライト／ダークテーマに自動追従します。

## リソース命名規則

`src/icons/` の kebab-case アイコン名のハイフンをアンダースコアへ変換し、`pixel_me_icon_` または `pixel_me_icon_smooth_` を先頭に付けます。たとえば `chevron-down` は `R.drawable.pixel_me_icon_chevron_down` または `R.drawable.pixel_me_icon_smooth_chevron_down` になります。ID が見つからない場合はコピー済みファイルまたはソースセット設定を確認して再ビルドしてください。
