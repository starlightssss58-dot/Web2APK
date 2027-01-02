import { AndroidProjectFile } from './types';

export const ROOT_AND_TEMPLATE_FILES: AndroidProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    module: 'root',
    language: 'gradle',
    summary: 'تعريف المشروع ووحدتي template و app ومستودعات الاعتماديات.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "Web2APK"
include(":template")
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    module: 'root',
    language: 'gradle',
    summary: 'إعلان إضافات AGP 8.7.3 وKotlin 2.0.21 وCompose Compiler على مستوى الجذر.',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}
`,
  },
  {
    path: 'gradle.properties',
    module: 'root',
    language: 'properties',
    summary: 'إعدادات الذاكرة وAndroidX والتوافق مع Gradle 8.11.1 وJDK 17.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
org.gradle.parallel=true
org.gradle.caching=true
`,
  },
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    module: 'root',
    language: 'properties',
    summary: 'تثبيت إصدار Gradle على 8.11.1.',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.11.1-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    module: 'root',
    language: 'toml',
    summary: 'فهرس الإصدارات الموحّد: AGP 8.7.3، Kotlin 2.0.21، ARSCLib، apksig، BouncyCastle.',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycle = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
coroutines = "1.9.0"
arsclib = "1.4.0"
apksig = "8.7.3"
bouncycastle = "1.79"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycle" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycle" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
reandroid-arsclib = { group = "io.github.reandroid", name = "ARSCLib", version.ref = "arsclib" }
android-apksig = { group = "com.android.tools.build", name = "apksig", version.ref = "apksig" }
bouncycastle-prov = { group = "org.bouncycastle", name = "bcprov-jdk18on", version.ref = "bouncycastle" }
bouncycastle-pkix = { group = "org.bouncycastle", name = "bcpkix-jdk18on", version.ref = "bouncycastle" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
`,
  },
  {
    path: '.gitignore',
    module: 'root',
    language: 'gitignore',
    summary: 'استبعاد ملفات البناء والمخرجات المؤقتة.',
    content: `*.iml
.gradle/
/local.properties
/.idea/
.DS_Store
/build/
/template/build/
/app/build/
/app/src/main/assets/template.apk
*.jks
*.keystore
*.p12
captures/
.externalNativeBuild/
.cxx/
`,
  },
  {
    path: 'README.md',
    module: 'root',
    language: 'markdown',
    summary: 'دليل تشغيل المشروع وبناء APK عبر Android Studio أو Gradle.',
    content: `# Web2APK (مشروع أندرويد أصلي)

تطبيق أندرويد مكتوب بلغة **Kotlin** وواجهة **Jetpack Compose + Material 3** باللغة العربية مع دعم **RTL** وأقل إصدار **API 24**.

## إعدادات البناء
- **AGP**: 8.7.3
- **Kotlin**: 2.0.21
- **Gradle**: 8.11.1
- **JDK**: 17
- **compileSdk / targetSdk**: 35
- **minSdk**: 24
- **التوقيع**: توقيع debug الافتراضي (دون keystore مخصص أو مفاتيح API أو ملف .env).

## البنية
- \`:template\` — تطبيق WebView خفيف يقرأ الرابط من \`assets/config.json\`. اسم الـ Activity مكتوب كاملًا في المانيفست (\`com.web2apk.template.WebViewActivity\`) والأيقونة ملف PNG مباشر (\`res/drawable-nodpi/ic_launcher.png\`).
- \`:app\` — يحتوي على مهمة Gradle باسم \`copyTemplateApk\` تبني \`:template:assembleDebug\` وتنسخ الناتج تلقائيًا إلى \`app/src/main/assets/template.apk\` قبل بناء التطبيق.

## كيف يعمل البناء على الهاتف؟
1. نسخ \`assets/template.apk\` إلى ملف مؤقت.
2. فتح الملف عبر **ARSCLib** (\`io.github.reandroid:ARSCLib:1.4.0\`) وتعديل \`AndroidManifest.xml\` الثنائي:
   - اسم الحزمة الجديد.
   - الاسم الظاهر للتطبيق (\`android:label\`).
   - إعادة كتابة \`android:authorities\` لكل عنصر \`<provider>\`.
   - إعادة كتابة أذونات AndroidX المرتبطة باسم الحزمة القديم مثل \`DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION\`.
3. استبدال \`assets/config.json\` وملف الأيقونة PNG داخل الحزمة.
4. حذف التوقيعات القديمة ثم توقيع الملف الناتج باستخدام **apksig** (\`com.android.tools.build:apksig:8.7.3\`) بمخططي **v1 و v2** وبمفتاح RSA يُنشأ ويُحفظ محليًا على الجهاز.

## تشغيل المشروع
1. افتح المجلد في **Android Studio** (JDK 17).
2. انتظر مزامنة Gradle.
3. شغّل المهمة:
   \`\`\`bash
   ./gradlew :app:assembleDebug
   \`\`\`
   (أو اضغط **Run** مباشرة في Android Studio — سيتم بناء \`:template\` ونسخ \`template.apk\` تلقائيًا).
   *ملاحظة:* إذا لم يكن \`gradlew\` مولّدًا في المجلد، استخدم Gradle المثبت لديك (\`gradle wrapper --gradle-version 8.11.1\`) أو افتح المشروع مباشرة من Android Studio الذي يقوم بتهيئته.
`,
  },

  // ========================== TEMPLATE MODULE ==========================
  {
    path: 'template/build.gradle.kts',
    module: 'template',
    language: 'gradle',
    summary: 'إعداد وحدة القالب الخفيفة template بتوقيع debug الافتراضي وJDK 17 وSDK 35.',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "com.web2apk.template"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.web2apk.template"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        debug {
            isMinifyEnabled = false
            isShrinkResources = false
        }
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            signingConfig = signingConfigs.getByName("debug")
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    androidResources {
        noCompress += "json"
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.activity:activity-ktx:1.9.3")
}
`,
  },
  {
    path: 'template/proguard-rules.pro',
    module: 'template',
    language: 'proguard',
    summary: 'قواعد ProGuard لوحدة القالب.',
    content: `-keep class com.web2apk.template.WebViewActivity { *; }
-keep class com.web2apk.template.WebConfig { *; }
`,
  },
  {
    path: 'template/src/main/AndroidManifest.xml',
    module: 'template',
    language: 'xml',
    summary: 'مانيفست القالب: اسم الـ Activity كامل، أيقونة PNG، دعم http المحلي، وFileProvider.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher"
        android:roundIcon="@drawable/ic_launcher"
        android:label="@string/app_name"
        android:networkSecurityConfig="@xml/network_security_config"
        android:supportsRtl="true"
        android:theme="@style/Theme.Web2ApkTemplate"
        android:usesCleartextTraffic="true">

        <activity
            android:name="com.web2apk.template.WebViewActivity"
            android:configChanges="orientation|screenSize|screenLayout|keyboardHidden|smallestScreenSize"
            android:exported="true"
            android:hardwareAccelerated="true"
            android:launchMode="singleTask"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>

    </application>

</manifest>
`,
  },
  {
    path: 'template/src/main/assets/config.json',
    module: 'template',
    language: 'json',
    summary: 'ملف الإعدادات الذي يستبدله منشئ التطبيقات داخل كل APK ناتج.',
    content: `{
  "url": "https://example.com",
  "appName": "Web2APK Template",
  "enableZoom": false,
  "allowHttp": true
}
`,
  },
  {
    path: 'template/src/main/java/com/web2apk/template/WebConfig.kt',
    module: 'template',
    language: 'kotlin',
    summary: 'قراءة وتحليل assets/config.json بأمان مع التحقق من الرابط.',
    content: `package com.web2apk.template

import android.content.Context
import org.json.JSONObject

data class WebConfig(
    val url: String,
    val appName: String,
    val enableZoom: Boolean,
    val allowHttp: Boolean
) {
    companion object {
        private const val CONFIG_FILE = "config.json"

        fun load(context: Context): WebConfig {
            return try {
                val raw = context.assets.open(CONFIG_FILE).bufferedReader(Charsets.UTF_8).use {
                    it.readText()
                }
                val json = JSONObject(raw)
                val parsedUrl = json.optString("url", "").trim()
                val parsedName = json.optString("appName", context.applicationInfo.loadLabel(context.packageManager).toString())
                    .trim()
                val enableZoom = json.optBoolean("enableZoom", false)
                val allowHttp = json.optBoolean("allowHttp", true)

                WebConfig(
                    url = normalizeUrl(parsedUrl),
                    appName = parsedName.ifBlank { "WebApp" },
                    enableZoom = enableZoom,
                    allowHttp = allowHttp
                )
            } catch (_: Exception) {
                WebConfig(
                    url = "",
                    appName = "WebApp",
                    enableZoom = false,
                    allowHttp = true
                )
            }
        }

        private fun normalizeUrl(raw: String): String {
            if (raw.isBlank()) return ""
            return if (raw.startsWith("http://", ignoreCase = true) ||
                raw.startsWith("https://", ignoreCase = true)
            ) {
                raw
            } else {
                "https://$raw"
            }
        }
    }
}
`,
  },
  {
    path: 'template/src/main/java/com/web2apk/template/WebViewActivity.kt',
    module: 'template',
    language: 'kotlin',
    summary: 'Activity خفيف لـ WebView مع JS وDOM Storage، رفع الملفات، التنزيل، زر الرجوع، شاشة الخطأ، ودعم http.',
    content: `package com.web2apk.template

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.DownloadManager
import android.content.ActivityNotFoundException
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Color
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.View
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.MimeTypeMap
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature
import java.io.File
import java.io.FileOutputStream

class WebViewActivity : ComponentActivity() {

    private lateinit var webView: WebView
    private lateinit var progressBar: ProgressBar
    private lateinit var errorContainer: LinearLayout
    private lateinit var errorTitle: TextView
    private lateinit var errorMessage: TextView
    private lateinit var retryButton: Button
    private lateinit var splashContainer: View
    private lateinit var splashAppName: TextView
    private lateinit var config: WebConfig

    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var pendingDownload: PendingDownload? = null
    private var lastFailedUrl: String? = null
    private var mainFrameFailed = false
    private var splashDismissed = false
    private val splashTimeoutRunnable = Runnable { dismissSplash() }

    private data class PendingDownload(
        val url: String,
        val userAgent: String,
        val contentDisposition: String,
        val mimeType: String
    )

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = filePathCallback ?: return@registerForActivityResult
        filePathCallback = null

        if (result.resultCode != Activity.RESULT_OK || result.data == null) {
            callback.onReceiveValue(null)
            return@registerForActivityResult
        }

        val data = result.data
        val uris = mutableListOf<Uri>()
        val clipData = data?.clipData
        if (clipData != null && clipData.itemCount > 0) {
            for (i in 0 until clipData.itemCount) {
                clipData.getItemAt(i).uri?.let(uris::add)
            }
        } else if (data?.data != null) {
            uris.add(data.data!!)
        }

        callback.onReceiveValue(if (uris.isNotEmpty()) uris.toTypedArray() else null)
    }

    private val storagePermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        val pending = pendingDownload
        pendingDownload = null
        if (granted && pending != null) {
            enqueueSystemDownload(pending)
        } else if (!granted) {
            Toast.makeText(this, "تم رفض إذن التخزين اللازم للتنزيل", Toast.LENGTH_LONG).show()
        }
    }

    companion object {
        private val DARK_BG_COLOR = Color.parseColor("#121212")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val initialBarColor = if (savedInstanceState == null) Color.BLACK else DARK_BG_COLOR
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(initialBarColor),
            navigationBarStyle = SystemBarStyle.dark(initialBarColor)
        )
        super.onCreate(savedInstanceState)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes = window.attributes.apply {
                layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
        }

        setContentView(R.layout.activity_webview)

        // تثبيت شريط الحالة والتنقل بلون أسود خلال الاستقبال ثم الداكن #121212 مع أيقونات فاتحة
        @Suppress("DEPRECATION")
        window.statusBarColor = initialBarColor
        @Suppress("DEPRECATION")
        window.navigationBarColor = initialBarColor
        val insetsController = WindowCompat.getInsetsController(window, window.decorView)
        insetsController.isAppearanceLightStatusBars = false
        insetsController.isAppearanceLightNavigationBars = false

        // تطبيق WindowInsets (systemBars و displayCutout و ime) كـ padding على android.R.id.content
        val contentRoot = findViewById<View>(android.R.id.content)
        contentRoot.setBackgroundColor(initialBarColor)
        ViewCompat.setOnApplyWindowInsetsListener(contentRoot) { view, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or
                    WindowInsetsCompat.Type.displayCutout() or
                    WindowInsetsCompat.Type.ime()
            )
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom)
            WindowInsetsCompat.CONSUMED
        }
        ViewCompat.requestApplyInsets(contentRoot)

        config = WebConfig.load(this)
        title = config.appName

        webView = findViewById(R.id.webView)
        progressBar = findViewById(R.id.progressBar)
        errorContainer = findViewById(R.id.errorContainer)
        errorTitle = findViewById(R.id.errorTitle)
        errorMessage = findViewById(R.id.errorMessage)
        retryButton = findViewById(R.id.retryButton)
        splashContainer = findViewById(R.id.splashContainer)
        splashAppName = findViewById(R.id.splashAppName)

        // عرض اسم التطبيق فقط في أسفل شاشة استقبال سوداء بدون أيقونة
        splashAppName.text = config.appName
        if (savedInstanceState != null) {
            splashDismissed = true
            splashContainer.visibility = View.GONE
        } else {
            splashContainer.visibility = View.VISIBLE
            splashContainer.alpha = 1f
            splashContainer.postDelayed(splashTimeoutRunnable, 3500L)
        }

        retryButton.setOnClickListener {
            val target = lastFailedUrl?.takeIf { it.isNotBlank() } ?: config.url
            if (target.isBlank()) {
                showError(
                    title = "الرابط غير صالح",
                    message = "لم يتم العثور على رابط موقع صالح داخل ملف الإعدادات."
                )
            } else if (!isNetworkAvailable() && !isLocalHostUrl(target)) {
                showError(
                    title = "لا يوجد اتصال بالإنترنت",
                    message = "تحقق من اتصال Wi-Fi أو بيانات الهاتف ثم أعد المحاولة."
                )
            } else {
                hideError()
                webView.loadUrl(target)
            }
        }

        setupWebView()
        setupBackNavigation()

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            loadInitialUrl()
        }
    }

    private fun loadInitialUrl() {
        val url = config.url
        if (url.isBlank()) {
            showError(
                title = "الرابط غير مضبوط",
                message = "ملف config.json لا يحتوي على رابط موقع صالح."
            )
            return
        }

        if (!config.allowHttp && url.startsWith("http://", ignoreCase = true)) {
            showError(
                title = "رابط HTTP غير مسموح",
                message = "تم تعطيل الروابط غير المشفرة لهذا التطبيق."
            )
            return
        }

        if (!isNetworkAvailable() && !isLocalHostUrl(url)) {
            lastFailedUrl = url
            showError(
                title = "لا يوجد اتصال بالإنترنت",
                message = "تعذّر فتح الموقع لأن الجهاز غير متصل حاليًا بالشبكة."
            )
            return
        }

        hideError()
        webView.loadUrl(url)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.javaScriptCanOpenWindowsAutomatically = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.setSupportZoom(config.enableZoom)
        settings.builtInZoomControls = config.enableZoom
        settings.displayZoomControls = false

        // تفعيل الوضع الداكن الدائم لمحتوى WebView
        webView.setBackgroundColor(DARK_BG_COLOR)
        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
            WebSettingsCompat.setAlgorithmicDarkeningAllowed(settings, true)
        }

        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, true)

        webView.addJavascriptInterface(BlobDownloadBridge(), "Web2ApkBridge")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                progressBar.progress = newProgress
                progressBar.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
            }

            override fun onShowFileChooser(
                webView: WebView?,
                callback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                filePathCallback?.onReceiveValue(null)
                filePathCallback = callback

                val chooserIntent = try {
                    fileChooserParams?.createIntent()?.apply {
                        if (fileChooserParams.mode == FileChooserParams.MODE_OPEN_MULTIPLE) {
                            putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                        }
                    } ?: buildFallbackFileIntent()
                } catch (_: Exception) {
                    buildFallbackFileIntent()
                }

                return try {
                    fileChooserLauncher.launch(chooserIntent)
                    true
                } catch (_: ActivityNotFoundException) {
                    filePathCallback?.onReceiveValue(null)
                    filePathCallback = null
                    Toast.makeText(
                        this@WebViewActivity,
                        "لا يوجد تطبيق على الجهاز لاختيار الملفات",
                        Toast.LENGTH_LONG
                    ).show()
                    false
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase() ?: return false
                if (scheme == "http" || scheme == "https") {
                    if (!config.allowHttp && scheme == "http") {
                        showError(
                            title = "رابط HTTP غير مسموح",
                            message = "يسمح هذا التطبيق بروابط HTTPS فقط."
                        )
                        return true
                    }
                    return false
                }
                return handleExternalScheme(uri)
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                mainFrameFailed = false
                if (url != null) {
                    lastFailedUrl = url
                }
                progressBar.visibility = View.VISIBLE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                progressBar.visibility = View.GONE
                if (!mainFrameFailed) {
                    hideError()
                }
                dismissSplash()
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.isForMainFrame == true) {
                    mainFrameFailed = true
                    lastFailedUrl = request.url?.toString()
                    val details = if (!isNetworkAvailable() && !isLocalHostUrl(lastFailedUrl.orEmpty())) {
                        "لا يوجد اتصال بالإنترنت حاليًا. تحقق من الشبكة ثم اضغط إعادة المحاولة."
                    } else {
                        "تعذّر تحميل الصفحة: \${error?.description ?: "خطأ في الاتصال بالخادم"}"
                    }
                    showError(
                        title = "تعذّر فتح الصفحة",
                        message = details
                    )
                }
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: WebResourceRequest?,
                errorResponse: WebResourceResponse?
            ) {
                if (request?.isForMainFrame == true && (errorResponse?.statusCode ?: 0) >= 500) {
                    mainFrameFailed = true
                    lastFailedUrl = request.url?.toString()
                    showError(
                        title = "خطأ في الخادم (\${errorResponse?.statusCode})",
                        message = "الخادم لم يستطع معالجة الطلب حاليًا. حاول مرة أخرى لاحقًا."
                    )
                }
            }
        }

        webView.setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
            handleDownload(
                PendingDownload(
                    url = url,
                    userAgent = userAgent,
                    contentDisposition = contentDisposition,
                    mimeType = mimeType
                )
            )
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                when {
                    errorContainer.visibility == View.VISIBLE && webView.canGoBack() -> {
                        hideError()
                        webView.goBack()
                    }
                    webView.canGoBack() -> webView.goBack()
                    else -> {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            }
        })
    }

    private fun handleDownload(download: PendingDownload) {
        val url = download.url
        when {
            url.startsWith("data:", ignoreCase = true) -> saveDataUriFile(url, download.mimeType)
            url.startsWith("blob:", ignoreCase = true) -> fetchBlobViaJs(url, download.mimeType)
            url.startsWith("http://", ignoreCase = true) ||
                url.startsWith("https://", ignoreCase = true) -> {
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q &&
                    ContextCompat.checkSelfPermission(
                        this,
                        Manifest.permission.WRITE_EXTERNAL_STORAGE
                    ) != PackageManager.PERMISSION_GRANTED
                ) {
                    pendingDownload = download
                    storagePermissionLauncher.launch(Manifest.permission.WRITE_EXTERNAL_STORAGE)
                } else {
                    enqueueSystemDownload(download)
                }
            }
            else -> Toast.makeText(this, "نوع رابط التنزيل غير مدعوم", Toast.LENGTH_SHORT).show()
        }
    }

    private fun enqueueSystemDownload(download: PendingDownload) {
        try {
            val fileName = URLUtil.guessFileName(
                download.url,
                download.contentDisposition,
                download.mimeType
            )
            val request = DownloadManager.Request(Uri.parse(download.url)).apply {
                setMimeType(download.mimeType)
                val cookies = CookieManager.getInstance().getCookie(download.url)
                if (!cookies.isNullOrBlank()) {
                    addRequestHeader("Cookie", cookies)
                }
                addRequestHeader("User-Agent", download.userAgent)
                setTitle(fileName)
                setDescription("جارٍ التنزيل...")
                setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
            }
            val manager = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            manager.enqueue(request)
            Toast.makeText(this, "بدأ تنزيل: $fileName", Toast.LENGTH_SHORT).show()
        } catch (e: Exception) {
            Toast.makeText(
                this,
                "تعذّر بدء التنزيل: \${e.localizedMessage ?: "خطأ غير معروف"}",
                Toast.LENGTH_LONG
            ).show()
        }
    }

    private fun fetchBlobViaJs(blobUrl: String, mimeType: String) {
        val safeUrl = blobUrl.replace("'", "\\\\'")
        val safeMime = mimeType.replace("'", "\\\\'")
        val js = """
            (function() {
              fetch('$safeUrl')
                .then(function(r) { return r.blob(); })
                .then(function(blob) {
                  var reader = new FileReader();
                  reader.onloadend = function() {
                    Web2ApkBridge.onBlobData(reader.result, '$safeMime');
                  };
                  reader.readAsDataURL(blob);
                })
                .catch(function() {
                  Web2ApkBridge.onBlobError();
                });
            })();
        """.trimIndent()
        webView.evaluateJavascript(js, null)
    }

    private fun saveDataUriFile(dataUri: String, fallbackMime: String) {
        try {
            val commaIndex = dataUri.indexOf(',')
            if (commaIndex <= 0) throw IllegalArgumentException("Invalid data URI")
            val header = dataUri.substring(5, commaIndex)
            val mime = header.substringBefore(';').ifBlank {
                fallbackMime.ifBlank { "application/octet-stream" }
            }
            val payload = dataUri.substring(commaIndex + 1)
            val bytes = if (header.contains(";base64", ignoreCase = true)) {
                Base64.decode(payload, Base64.DEFAULT)
            } else {
                payload.toByteArray(Charsets.UTF_8)
            }
            val ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(mime) ?: "bin"
            val fileName = "download_\${System.currentTimeMillis()}.$ext"

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                    put(MediaStore.Downloads.MIME_TYPE, mime)
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                }
                val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    ?: throw IllegalStateException("فشل إنشاء ملف في التنزيلات")
                contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
            } else {
                val dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                if (!dir.exists()) dir.mkdirs()
                FileOutputStream(File(dir, fileName)).use { it.write(bytes) }
            }
            Toast.makeText(this, "تم حفظ الملف: $fileName", Toast.LENGTH_SHORT).show()
        } catch (e: Exception) {
            Toast.makeText(
                this,
                "فشل حفظ الملف: \${e.localizedMessage ?: "خطأ غير معروف"}",
                Toast.LENGTH_LONG
            ).show()
        }
    }

    private inner class BlobDownloadBridge {
        @JavascriptInterface
        fun onBlobData(dataUrl: String, mimeType: String) {
            runOnUiThread {
                saveDataUriFile(dataUrl, mimeType)
            }
        }

        @JavascriptInterface
        fun onBlobError() {
            runOnUiThread {
                Toast.makeText(this@WebViewActivity, "تعذّر تنزيل ملف Blob", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun handleExternalScheme(uri: Uri): Boolean {
        return try {
            val intent = Intent(Intent.ACTION_VIEW, uri)
            startActivity(intent)
            true
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, "لا يوجد تطبيق متاح لفتح هذا الرابط", Toast.LENGTH_SHORT).show()
            true
        }
    }

    private fun buildFallbackFileIntent(): Intent {
        return Intent(Intent.ACTION_GET_CONTENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "*/*"
            putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
        }
    }

    private fun dismissSplash() {
        if (splashDismissed || !::splashContainer.isInitialized) return
        splashDismissed = true
        splashContainer.removeCallbacks(splashTimeoutRunnable)
        @Suppress("DEPRECATION")
        window.statusBarColor = DARK_BG_COLOR
        @Suppress("DEPRECATION")
        window.navigationBarColor = DARK_BG_COLOR
        findViewById<View>(android.R.id.content).setBackgroundColor(DARK_BG_COLOR)
        splashContainer.animate()
            .alpha(0f)
            .setDuration(220L)
            .withEndAction {
                splashContainer.visibility = View.GONE
            }
            .start()
    }

    private fun showError(title: String, message: String) {
        errorTitle.text = title
        errorMessage.text = message
        errorContainer.visibility = View.VISIBLE
        webView.visibility = View.GONE
        progressBar.visibility = View.GONE
        dismissSplash()
    }

    private fun hideError() {
        errorContainer.visibility = View.GONE
        webView.visibility = View.VISIBLE
    }

    private fun isNetworkAvailable(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = cm.activeNetwork ?: return false
        val capabilities = cm.getNetworkCapabilities(network) ?: return false
        return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    private fun isLocalHostUrl(url: String): Boolean {
        val host = Uri.parse(url).host?.lowercase() ?: return false
        return host == "localhost" ||
            host == "127.0.0.1" ||
            host == "10.0.2.2" ||
            host.startsWith("192.168.") ||
            host.startsWith("10.") ||
            host.endsWith(".local")
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        if (::splashContainer.isInitialized) {
            splashContainer.removeCallbacks(splashTimeoutRunnable)
        }
        filePathCallback?.onReceiveValue(null)
        filePathCallback = null
        webView.destroy()
        super.onDestroy()
    }
}
`,
  },
  {
    path: 'template/src/main/res/layout/activity_webview.xml',
    module: 'template',
    language: 'xml',
    summary: 'واجهة WebView الداكنة وشريط التقدم وشاشة الخطأ العربية RTL مع زر إعادة المحاولة.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#121212"
    android:layoutDirection="rtl">

    <WebView
        android:id="@+id/webView"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:background="#121212" />

    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="3dp"
        android:layout_gravity="top"
        android:indeterminate="false"
        android:max="100"
        android:progressTint="#C084B8"
        android:visibility="gone" />

    <LinearLayout
        android:id="@+id/errorContainer"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:background="#121212"
        android:gravity="center"
        android:orientation="vertical"
        android:padding="32dp"
        android:visibility="gone">

        <TextView
            android:id="@+id/errorTitle"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:gravity="center"
            android:text="لا يوجد اتصال بالإنترنت"
            android:textColor="#F1F5F9"
            android:textSize="20sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/errorMessage"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:gravity="center"
            android:lineSpacingExtra="4dp"
            android:text="تحقق من اتصال Wi-Fi أو بيانات الهاتف ثم أعد المحاولة."
            android:textColor="#CBD5E1"
            android:textSize="15sp" />

        <Button
            android:id="@+id/retryButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="24dp"
            android:backgroundTint="#52194C"
            android:minWidth="160dp"
            android:paddingHorizontal="24dp"
            android:paddingVertical="12dp"
            android:text="إعادة المحاولة"
            android:textColor="#FFFFFF"
            android:textSize="15sp" />
    </LinearLayout>

    <FrameLayout
        android:id="@+id/splashContainer"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:background="#000000"
        android:clickable="true"
        android:focusable="true">

        <TextView
            android:id="@+id/splashAppName"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_gravity="bottom|center_horizontal"
            android:layout_marginHorizontal="24dp"
            android:layout_marginBottom="44dp"
            android:ellipsize="end"
            android:fontFamily="sans-serif"
            android:gravity="center"
            android:letterSpacing="0.01"
            android:maxLines="1"
            android:textColor="#F5F5F5"
            android:textSize="22sp"
            android:textStyle="normal" />
    </FrameLayout>

</FrameLayout>
`,
  },
  {
    path: 'template/src/main/res/xml/network_security_config.xml',
    module: 'template',
    language: 'xml',
    summary: 'السماح بروابط http المحلية والعامة المطلوبة لدعم الشبكات المحلية (localhost / 192.168.x.x).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
</network-security-config>
`,
  },
  {
    path: 'template/src/main/res/xml/file_paths.xml',
    module: 'template',
    language: 'xml',
    summary: 'مسارات FileProvider داخل القالب (تُعدّل authority الخاصة به تلقائيًا عند البناء).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <cache-path name="shared_cache" path="." />
    <files-path name="internal_files" path="." />
    <external-path name="external_downloads" path="Download/" />
</paths>
`,
  },
  {
    path: 'template/src/main/res/values/strings.xml',
    module: 'template',
    language: 'xml',
    summary: 'الاسم الافتراضي للقالب قبل استبداله عبر ARSCLib.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Web2APK Template</string>
</resources>
`,
  },
  {
    path: 'template/src/main/res/values/themes.xml',
    module: 'template',
    language: 'xml',
    summary: 'سمة داكنة دائمة (#121212) مع خلفية استقبال سوداء (#000000) بدون شاشة بيضاء.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Web2ApkTemplate" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#000000</item>
        <item name="android:statusBarColor">#000000</item>
        <item name="android:navigationBarColor">#000000</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:windowLightNavigationBar">false</item>
    </style>
</resources>
`,
  },
  {
    path: 'template/src/main/res/drawable/ic_splash_empty.xml',
    module: 'template',
    language: 'xml',
    summary: 'رسم شفاف لمنع ظهور أيقونة التطبيق في وسط شاشة الاستقبال على أندرويد 12 فأحدث.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <size
        android:width="1dp"
        android:height="1dp" />
    <solid android:color="@android:color/transparent" />
</shape>
`,
  },
  {
    path: 'template/src/main/res/values-v31/themes.xml',
    module: 'template',
    language: 'xml',
    summary: 'إعداد شاشة استقبال سوداء (#000000) بدون أيقونة على أندرويد 12 فأحدث (API 31+).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Web2ApkTemplate" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#000000</item>
        <item name="android:statusBarColor">#000000</item>
        <item name="android:navigationBarColor">#000000</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:windowLightNavigationBar">false</item>
        <item name="android:windowSplashScreenBackground">#000000</item>
        <item name="android:windowSplashScreenAnimatedIcon">@drawable/ic_splash_empty</item>
        <item name="android:windowSplashScreenIconBackgroundColor">#000000</item>
    </style>
</resources>
`,
  },
];
