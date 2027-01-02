import { AndroidProjectFile } from './types';

export const APP_MODULE_FILES: AndroidProjectFile[] = [
  {
    path: 'app/build.gradle.kts',
    module: 'app',
    language: 'gradle',
    summary: 'إعداد وحدة app مع مهمة copyTemplateApk التلقائية قبل البناء، واعتماديات ARSCLib وapksig وCompose.',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

val stableKeystorePath = System.getenv("KEYSTORE_PATH")
val stableKeystorePassword = System.getenv("KEYSTORE_PASSWORD")
val stableKeyAlias = System.getenv("KEY_ALIAS")
val stableKeyPassword = System.getenv("KEY_PASSWORD")
val hasStableSigning = !stableKeystorePath.isNullOrBlank() &&
    !stableKeystorePassword.isNullOrBlank() &&
    !stableKeyAlias.isNullOrBlank() &&
    !stableKeyPassword.isNullOrBlank()

android {
    namespace = "com.web2apk.builder"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.web2apk.builder"
        minSdk = 24
        targetSdk = 35
        versionCode = System.getenv("APP_VERSION_CODE")?.toIntOrNull() ?: 1
        versionName = "1.0.0"
    }

    signingConfigs {
        if (hasStableSigning) {
            create("stable") {
                storeFile = file(stableKeystorePath!!)
                storePassword = stableKeystorePassword
                keyAlias = stableKeyAlias
                keyPassword = stableKeyPassword
                enableV1Signing = true
                enableV2Signing = true
            }
        }
    }

    buildTypes {
        debug {
            isMinifyEnabled = false
            signingConfig = if (hasStableSigning) {
                signingConfigs.getByName("stable")
            } else {
                signingConfigs.getByName("debug")
            }
        }
        release {
            isMinifyEnabled = false
            signingConfig = if (hasStableSigning) {
                signingConfigs.getByName("stable")
            } else {
                signingConfigs.getByName("debug")
            }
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

    buildFeatures {
        compose = true
    }

    androidResources {
        noCompress += "apk"
    }

    packaging {
        resources {
            excludes += setOf(
                "META-INF/DEPENDENCIES",
                "META-INF/LICENSE",
                "META-INF/LICENSE.txt",
                "META-INF/LICENSE.md",
                "META-INF/NOTICE",
                "META-INF/NOTICE.txt",
                "META-INF/NOTICE.md",
                "META-INF/AL2.0",
                "META-INF/LGPL2.1",
                "META-INF/BCKEY.DSA",
                "META-INF/BCKEY.SF",
                "META-INF/versions/9/OSGI-INF/MANIFEST.MF"
            )
        }
    }
}

val copyTemplateApk by tasks.registering(Copy::class) {
    description = "Builds :template and copies template-debug.apk into app/src/main/assets/template.apk"
    group = "web2apk"
    dependsOn(":template:assembleDebug")

    val templateApk = project(":template").layout.buildDirectory.file(
        "outputs/apk/debug/template-debug.apk"
    )
    from(templateApk)
    into(layout.projectDirectory.dir("src/main/assets"))
    rename { "template.apk" }
}

tasks.named("preBuild").configure {
    dependsOn(copyTemplateApk)
}

tasks.matching { task ->
    task.name.startsWith("merge") && task.name.endsWith("Assets")
}.configureEach {
    dependsOn(copyTemplateApk)
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.kotlinx.coroutines.android)

    // تعديل المانيفست الثنائي والموارد دون Gradle على الهاتف
    implementation(libs.reandroid.arsclib)

    // توقيع ملف APK الناتج بمخططي v1 و v2
    implementation(libs.android.apksig)

    // إنشاء شهادة X.509 موقّعة ذاتيًا وحفظ المفتاح في PKCS12 محليًا
    implementation(libs.bouncycastle.prov)
    implementation(libs.bouncycastle.pkix)

    debugImplementation(libs.androidx.ui.tooling)
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    module: 'app',
    language: 'proguard',
    summary: 'قواعد الحفاظ على كلاسات ARSCLib وapksig وBouncyCastle.',
    content: `-keep class com.reandroid.** { *; }
-keep class com.android.apksig.** { *; }
-keep class org.bouncycastle.** { *; }
-dontwarn org.bouncycastle.**
-dontwarn java.lang.management.**
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    module: 'app',
    language: 'xml',
    summary: 'مانيفست Web2APK مع REQUEST_INSTALL_PACKAGES وFileProvider ودعم RTL.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher"
        android:roundIcon="@drawable/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.Web2APK">

        <activity
            android:name="com.web2apk.builder.MainActivity"
            android:exported="true"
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
    path: 'app/src/main/res/xml/file_paths.xml',
    module: 'app',
    language: 'xml',
    summary: 'مشاركة وتثبيت ملفات APK المنشأة عبر FileProvider بأمان.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <files-path name="generated_apks" path="generated_apks/" />
    <cache-path name="apk_cache" path="." />
</paths>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    module: 'app',
    language: 'xml',
    summary: 'اسم التطبيق Web2APK.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Web2APK</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    module: 'app',
    language: 'xml',
    summary: 'سمة Material 3 لتطبيق Web2APK مع خلفية استقبال سوداء (#000000).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Web2APK" parent="android:Theme.Material.Light.NoActionBar">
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
    path: 'app/src/main/res/drawable/ic_splash_empty.xml',
    module: 'app',
    language: 'xml',
    summary: 'رسم شفاف لمنع ظهور أيقونة Web2APK في وسط شاشة الاستقبال على أندرويد 12 فأحدث.',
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
    path: 'app/src/main/res/values-v31/themes.xml',
    module: 'app',
    language: 'xml',
    summary: 'شاشة استقبال سوداء بدون أيقونة لتطبيق Web2APK على أندرويد 12 فأحدث (API 31+).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Web2APK" parent="android:Theme.Material.Light.NoActionBar">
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
  {
    path: 'app/src/main/java/com/web2apk/builder/MainActivity.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'نقطة الدخول الرئيسية مع شاشة استقبال سوداء بدون أيقونة وعنوان Web2APK في الأسفل ثم واجهة Compose RTL.',
    content: `package com.web2apk.builder

import android.graphics.Color as AndroidColor
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.web2apk.builder.ui.Web2ApkApp
import com.web2apk.builder.ui.theme.Web2ApkTheme
import kotlinx.coroutines.delay

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(AndroidColor.BLACK),
            navigationBarStyle = SystemBarStyle.dark(AndroidColor.BLACK)
        )
        super.onCreate(savedInstanceState)
        setContent {
            var showSplash by rememberSaveable { mutableStateOf(true) }

            LaunchedEffect(showSplash) {
                if (showSplash) {
                    delay(950L)
                    showSplash = false
                } else {
                    enableEdgeToEdge()
                }
            }

            Web2ApkTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                        Web2ApkApp()
                    }

                    AnimatedVisibility(
                        visible = showSplash,
                        exit = fadeOut(animationSpec = tween(durationMillis = 220))
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(Color.Black)
                                .navigationBarsPadding()
                                .padding(horizontal = 24.dp, vertical = 44.dp),
                            contentAlignment = Alignment.BottomCenter
                        ) {
                            Text(
                                text = "Web2APK",
                                color = Color(0xFFF5F5F5),
                                fontSize = 22.sp,
                                fontWeight = FontWeight.Normal,
                                fontFamily = FontFamily.SansSerif,
                                letterSpacing = 0.2.sp,
                                maxLines = 1
                            )
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/ui/theme/Theme.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'ألوان وتصميم Material 3 متوازن وعالي التباين للعربية.',
    content: `package com.web2apk.builder.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = Color(0xFF52194C),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFF3E6F1),
    onPrimaryContainer = Color(0xFF3D1740),
    secondary = Color(0xFF334155),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFE2E8F0),
    onSecondaryContainer = Color(0xFF0F172A),
    background = Color(0xFFF6F7F9),
    onBackground = Color(0xFF0F172A),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF0F172A),
    surfaceVariant = Color(0xFFF1F5F9),
    onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFFCBD5E1),
    error = Color(0xFFB91C1C),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFEE2E2),
    onErrorContainer = Color(0xFF7F1D1D)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFFC084B8),
    onPrimary = Color(0xFF29102D),
    primaryContainer = Color(0xFF3D1740),
    onPrimaryContainer = Color(0xFFF3E6F1),
    secondary = Color(0xFF94A3B8),
    onSecondary = Color(0xFF0F172A),
    background = Color(0xFF0B1120),
    onBackground = Color(0xFFF8FAFC),
    surface = Color(0xFF111827),
    onSurface = Color(0xFFF8FAFC),
    surfaceVariant = Color(0xFF1E293B),
    onSurfaceVariant = Color(0xFFCBD5E1),
    outline = Color(0xFF334155),
    error = Color(0xFFF87171),
    onError = Color(0xFF450A0A)
)

@Composable
fun Web2ApkTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/model/GeneratedApp.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'نماذج البيانات ومدقق اسم الحزمة والرابط مع رسائل خطأ عربية واضحة.',
    content: `package com.web2apk.builder.model

import android.net.Uri
import android.text.format.Formatter
import android.content.Context

data class GeneratedApp(
    val id: String,
    val appName: String,
    val packageName: String,
    val url: String,
    val apkPath: String,
    val iconPath: String?,
    val sizeBytes: Long,
    val createdAtMillis: Long,
    val allowHttp: Boolean,
    val enableZoom: Boolean
) {
    fun formattedSize(context: Context): String = Formatter.formatShortFileSize(context, sizeBytes)
}

data class BuildRequest(
    val url: String,
    val appName: String,
    val packageName: String,
    val iconUri: Uri?,
    val allowHttp: Boolean,
    val enableZoom: Boolean
)

object InputValidator {
    private val PACKAGE_SEGMENT_REGEX = Regex("^[a-zA-Z][a-zA-Z0-9_]*$")
    private val JAVA_KEYWORDS = setOf(
        "abstract", "assert", "boolean", "break", "byte", "case", "catch", "char", "class",
        "const", "continue", "default", "do", "double", "else", "enum", "extends", "final",
        "finally", "float", "for", "goto", "if", "implements", "import", "instanceof", "int",
        "interface", "long", "native", "new", "package", "private", "protected", "public",
        "return", "short", "static", "strictfp", "super", "switch", "synchronized", "this",
        "throw", "throws", "transient", "try", "void", "volatile", "while", "true", "false", "null"
    )

    fun validatePackageName(raw: String): String? {
        val pkg = raw.trim()
        if (pkg.isEmpty()) return "يرجى إدخال اسم الحزمة."
        if (pkg.contains(" ")) return "اسم الحزمة يجب ألا يحتوي على مسافات."
        if (pkg.startsWith(".") || pkg.endsWith(".") || pkg.contains("..")) {
            return "تحقق من موضع النقاط في اسم الحزمة."
        }
        val segments = pkg.split('.')
        if (segments.size < 2) {
            return "يجب أن يتكوّن اسم الحزمة من مقطعين على الأقل مثل com.example.app"
        }
        for (segment in segments) {
            if (!PACKAGE_SEGMENT_REGEX.matches(segment)) {
                return "المقطع '$segment' غير صالح؛ يجب أن يبدأ بحرف إنجليزي ويحتوي على أحرف أو أرقام أو شرطة سفلية فقط."
            }
            if (JAVA_KEYWORDS.contains(segment.lowercase())) {
                return "لا يمكن استخدام الكلمة المحجوزة '$segment' داخل اسم الحزمة."
            }
        }
        if (pkg.length > 150) {
            return "اسم الحزمة طويل جدًا (الحد الأقصى 150 حرفًا)."
        }
        if (pkg == "com.web2apk.builder") {
            return "لا يمكن استخدام نفس اسم حزمة تطبيق Web2APK نفسه."
        }
        return null
    }

    fun validateAppName(raw: String): String? {
        val name = raw.trim()
        if (name.isEmpty()) return "يرجى إدخال اسم التطبيق."
        if (name.length < 2) return "اسم التطبيق قصير جدًا (حرفان على الأقل)."
        if (name.length > 48) return "اسم التطبيق طويل جدًا (الحد الأقصى 48 حرفًا)."
        return null
    }

    fun validateUrl(raw: String, allowHttp: Boolean): String? {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return "يرجى إدخال رابط الموقع."
        val normalized = if (trimmed.startsWith("http://", ignoreCase = true) ||
            trimmed.startsWith("https://", ignoreCase = true)
        ) {
            trimmed
        } else {
            "https://$trimmed"
        }

        val parsed = try {
            Uri.parse(normalized)
        } catch (_: Exception) {
            return "صيغة الرابط غير صالحة."
        }

        val scheme = parsed.scheme?.lowercase()
        if (scheme != "http" && scheme != "https") {
            return "يجب أن يبدأ الرابط بـ http:// أو https://"
        }
        if (scheme == "http" && !allowHttp) {
            return "روابط http:// معطّلة؛ فعّل خيار دعم HTTP أو استخدم https://"
        }
        val host = parsed.host
        if (host.isNullOrBlank()) {
            return "الرابط لا يحتوي على نطاق أو عنوان IP صالح."
        }
        return null
    }

    fun normalizeUrl(raw: String): String {
        val trimmed = raw.trim()
        return if (trimmed.startsWith("http://", ignoreCase = true) ||
            trimmed.startsWith("https://", ignoreCase = true)
        ) {
            trimmed
        } else {
            "https://$trimmed"
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/data/AppRepository.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'حفظ واسترجاع وحذف قائمة التطبيقات المُنشأة محليًا بصيغة JSON.',
    content: `package com.web2apk.builder.data

import android.content.Context
import com.web2apk.builder.model.GeneratedApp
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

class AppRepository(private val context: Context) {

    private val registryFile: File
        get() = File(context.filesDir, "apps_registry.json")

    val apksDir: File
        get() = File(context.filesDir, "generated_apks").apply {
            if (!exists()) mkdirs()
        }

    val iconsDir: File
        get() = File(context.filesDir, "generated_icons").apply {
            if (!exists()) mkdirs()
        }

    fun loadAll(): List<GeneratedApp> {
        if (!registryFile.exists()) return emptyList()
        return try {
            val content = registryFile.readText(Charsets.UTF_8)
            val array = JSONArray(content)
            val list = mutableListOf<GeneratedApp>()
            for (i in 0 until array.length()) {
                val obj = array.getJSONObject(i)
                val apkPath = obj.optString("apkPath")
                val apkFile = File(apkPath)
                if (!apkFile.exists()) continue
                list.add(
                    GeneratedApp(
                        id = obj.getString("id"),
                        appName = obj.getString("appName"),
                        packageName = obj.getString("packageName"),
                        url = obj.getString("url"),
                        apkPath = apkPath,
                        iconPath = obj.optString("iconPath").takeIf { it.isNotBlank() && File(it).exists() },
                        sizeBytes = apkFile.length(),
                        createdAtMillis = obj.optLong("createdAtMillis", apkFile.lastModified()),
                        allowHttp = obj.optBoolean("allowHttp", true),
                        enableZoom = obj.optBoolean("enableZoom", false)
                    )
                )
            }
            list.sortedByDescending { it.createdAtMillis }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun save(app: GeneratedApp) {
        val current = loadAll().filterNot { it.id == app.id }.toMutableList()
        current.add(0, app)
        persist(current)
    }

    fun delete(app: GeneratedApp) {
        runCatching { File(app.apkPath).delete() }
        app.iconPath?.let { path -> runCatching { File(path).delete() } }
        val remaining = loadAll().filterNot { it.id == app.id }
        persist(remaining)
    }

    private fun persist(list: List<GeneratedApp>) {
        val array = JSONArray()
        for (item in list) {
            val obj = JSONObject().apply {
                put("id", item.id)
                put("appName", item.appName)
                put("packageName", item.packageName)
                put("url", item.url)
                put("apkPath", item.apkPath)
                put("iconPath", item.iconPath ?: "")
                put("sizeBytes", item.sizeBytes)
                put("createdAtMillis", item.createdAtMillis)
                put("allowHttp", item.allowHttp)
                put("enableZoom", item.enableZoom)
            }
            array.put(obj)
        }
        val tmp = File(context.filesDir, "apps_registry.json.tmp")
        tmp.writeText(array.toString(2), Charsets.UTF_8)
        tmp.renameTo(registryFile)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/engine/ApkSignerKeyStore.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'إنشاء مفتاح RSA-2048 وشهادة X.509 ذاتية التوقيع وحفظهما محليًا في ملف PKCS12 على الجهاز.',
    content: `package com.web2apk.builder.engine

import android.content.Context
import org.bouncycastle.asn1.x500.X500Name
import org.bouncycastle.cert.jcajce.JcaX509CertificateConverter
import org.bouncycastle.cert.jcajce.JcaX509v3CertificateBuilder
import org.bouncycastle.jce.provider.BouncyCastleProvider
import org.bouncycastle.operator.jcajce.JcaContentSignerBuilder
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.math.BigInteger
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.PrivateKey
import java.security.SecureRandom
import java.security.Security
import java.security.cert.X509Certificate
import java.util.Date

data class SigningCredentials(
    val privateKey: PrivateKey,
    val certificate: X509Certificate
)

object ApkSignerKeyStore {

    private const val STORE_FILE_NAME = "web2apk_signing.p12"
    private const val KEY_ALIAS = "web2apk_local_key"
    private const val STORE_PASSWORD_FALLBACK = "web2apk_local_store"

    fun loadOrCreate(context: Context): SigningCredentials {
        ensureBouncyCastleProvider()

        val signingDir = File(context.filesDir, "signing").apply {
            if (!exists()) mkdirs()
        }
        val storeFile = File(signingDir, STORE_FILE_NAME)
        val password = loadOrCreatePassword(signingDir)

        if (storeFile.exists() && storeFile.length() > 0L) {
            try {
                return loadFromFile(storeFile, password)
            } catch (_: Exception) {
                storeFile.delete()
            }
        }

        val credentials = generateSelfSignedCredentials()
        saveToFile(storeFile, password, credentials)
        return credentials
    }

    private fun loadFromFile(storeFile: File, password: CharArray): SigningCredentials {
        val keyStore = KeyStore.getInstance("PKCS12")
        FileInputStream(storeFile).use { input ->
            keyStore.load(input, password)
        }
        val privateKey = keyStore.getKey(KEY_ALIAS, password) as? PrivateKey
            ?: throw IllegalStateException("تعذّر استخراج المفتاح الخاص من المخزن المحلي.")
        val certificate = keyStore.getCertificate(KEY_ALIAS) as? X509Certificate
            ?: throw IllegalStateException("تعذّر استخراج الشهادة من المخزن المحلي.")
        return SigningCredentials(privateKey, certificate)
    }

    private fun saveToFile(storeFile: File, password: CharArray, credentials: SigningCredentials) {
        val keyStore = KeyStore.getInstance("PKCS12")
        keyStore.load(null, null)
        keyStore.setKeyEntry(
            KEY_ALIAS,
            credentials.privateKey,
            password,
            arrayOf(credentials.certificate)
        )
        val tmp = File(storeFile.parentFile, "$STORE_FILE_NAME.tmp")
        FileOutputStream(tmp).use { output ->
            keyStore.store(output, password)
        }
        if (!tmp.renameTo(storeFile)) {
            tmp.copyTo(storeFile, overwrite = true)
            tmp.delete()
        }
    }

    private fun generateSelfSignedCredentials(): SigningCredentials {
        val keyPairGenerator = KeyPairGenerator.getInstance("RSA")
        keyPairGenerator.initialize(2048, SecureRandom())
        val keyPair = keyPairGenerator.generateKeyPair()

        val now = System.currentTimeMillis()
        val notBefore = Date(now - 24L * 60 * 60 * 1000)
        val notAfter = Date(now + 30L * 365 * 24 * 60 * 60 * 1000)
        val serial = BigInteger(128, SecureRandom()).abs()
        val subject = X500Name("CN=Web2APK Local Signer, O=Web2APK, C=XX")

        val certBuilder = JcaX509v3CertificateBuilder(
            subject,
            serial,
            notBefore,
            notAfter,
            subject,
            keyPair.public
        )

        val signer = JcaContentSignerBuilder("SHA256withRSA")
            .setProvider(BouncyCastleProvider.PROVIDER_NAME)
            .build(keyPair.private)

        val holder = certBuilder.build(signer)
        val certificate = JcaX509CertificateConverter()
            .setProvider(BouncyCastleProvider.PROVIDER_NAME)
            .getCertificate(holder)

        return SigningCredentials(
            privateKey = keyPair.private,
            certificate = certificate
        )
    }

    private fun loadOrCreatePassword(signingDir: File): CharArray {
        val secretFile = File(signingDir, "store.secret")
        if (secretFile.exists()) {
            val saved = secretFile.readText(Charsets.UTF_8).trim()
            if (saved.length >= 16) return saved.toCharArray()
        }
        val bytes = ByteArray(24)
        SecureRandom().nextBytes(bytes)
        val generated = bytes.joinToString("") { "%02x".format(it) }.ifBlank { STORE_PASSWORD_FALLBACK }
        secretFile.writeText(generated, Charsets.UTF_8)
        return generated.toCharArray()
    }

    private fun ensureBouncyCastleProvider() {
        val existing = Security.getProvider(BouncyCastleProvider.PROVIDER_NAME)
        if (existing == null || existing !is BouncyCastleProvider) {
            if (existing != null) {
                Security.removeProvider(BouncyCastleProvider.PROVIDER_NAME)
            }
            Security.addProvider(BouncyCastleProvider())
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/util/IconProcessor.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'تحويل الأيقونة المختارة إلى ملف PNG مربع 512×512 أو إنشاء أيقونة افتراضية.',
    content: `package com.web2apk.builder.util

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.RectF
import android.net.Uri
import java.io.ByteArrayOutputStream
import kotlin.math.max
import kotlin.math.min

object IconProcessor {

    private const val TARGET_SIZE = 512

    fun loadAsPngBytes(context: Context, uri: Uri?, appName: String): ByteArray {
        val bitmap = if (uri != null) {
            decodeAndSquare(context, uri)
        } else {
            null
        } ?: createDefaultIconBitmap(appName)

        return try {
            val out = ByteArrayOutputStream()
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
            out.toByteArray()
        } finally {
            bitmap.recycle()
        }
    }

    private fun decodeAndSquare(context: Context, uri: Uri): Bitmap? {
        return try {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            context.contentResolver.openInputStream(uri)?.use { stream ->
                BitmapFactory.decodeStream(stream, null, bounds)
            }
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null

            var sampleSize = 1
            while (max(bounds.outWidth, bounds.outHeight) / sampleSize > TARGET_SIZE * 2) {
                sampleSize *= 2
            }

            val options = BitmapFactory.Options().apply { inSampleSize = sampleSize }
            val decoded = context.contentResolver.openInputStream(uri)?.use { stream ->
                BitmapFactory.decodeStream(stream, null, options)
            } ?: return null

            val side = min(decoded.width, decoded.height)
            val left = (decoded.width - side) / 2
            val top = (decoded.height - side) / 2
            val cropped = Bitmap.createBitmap(decoded, left, top, side, side)
            if (cropped !== decoded) decoded.recycle()

            val scaled = Bitmap.createScaledBitmap(cropped, TARGET_SIZE, TARGET_SIZE, true)
            if (scaled !== cropped) cropped.recycle()
            scaled
        } catch (_: Exception) {
            null
        }
    }

    private fun createDefaultIconBitmap(appName: String): Bitmap {
        val bitmap = Bitmap.createBitmap(TARGET_SIZE, TARGET_SIZE, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)

        val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#52194C")
        }
        val corner = TARGET_SIZE * 0.22f
        canvas.drawRoundRect(
            RectF(0f, 0f, TARGET_SIZE.toFloat(), TARGET_SIZE.toFloat()),
            corner,
            corner,
            bgPaint
        )

        val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(42, 255, 255, 255)
            style = Paint.Style.STROKE
            strokeWidth = 10f
        }
        val inset = 46f
        canvas.drawRoundRect(
            RectF(inset, inset, TARGET_SIZE - inset, TARGET_SIZE - inset),
            corner * 0.72f,
            corner * 0.72f,
            ringPaint
        )

        val initial = appName.trim().firstOrNull()?.uppercaseChar()?.toString() ?: "W"
        val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textSize = 230f
            isFakeBoldText = true
            textAlign = Paint.Align.CENTER
        }
        val textBounds = Rect()
        textPaint.getTextBounds(initial, 0, initial.length, textBounds)
        val centerX = TARGET_SIZE / 2f
        val centerY = TARGET_SIZE / 2f - textBounds.exactCenterY()
        canvas.drawText(initial, centerX, centerY, textPaint)

        return bitmap
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/engine/ApkBuilderEngine.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'محرك بناء APK على الهاتف: يعدّل نسخة من template.apk بـ ARSCLib ويوقّعها بـ apksig (v1 و v2).',
    content: `package com.web2apk.builder.engine

import android.content.Context
import com.android.apksig.ApkSigner
import com.android.apksig.KeyConfig
import com.reandroid.apk.ApkModule
import com.reandroid.archive.ByteInputSource
import com.reandroid.arsc.chunk.xml.ResXmlElement
import com.web2apk.builder.data.AppRepository
import com.web2apk.builder.model.BuildRequest
import com.web2apk.builder.model.GeneratedApp
import com.web2apk.builder.model.InputValidator
import com.web2apk.builder.util.IconProcessor
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.util.UUID

class ApkBuilderEngine(
    private val context: Context,
    private val repository: AppRepository
) {

    companion object {
        private const val TEMPLATE_ASSET_NAME = "template.apk"
    }

    fun build(
        request: BuildRequest,
        onProgress: (String) -> Unit
    ): GeneratedApp {
        val urlError = InputValidator.validateUrl(request.url, request.allowHttp)
        if (urlError != null) throw IllegalArgumentException(urlError)

        val nameError = InputValidator.validateAppName(request.appName)
        if (nameError != null) throw IllegalArgumentException(nameError)

        val pkgError = InputValidator.validatePackageName(request.packageName)
        if (pkgError != null) throw IllegalArgumentException(pkgError)

        val normalizedUrl = InputValidator.normalizeUrl(request.url)
        val cleanName = request.appName.trim()
        val cleanPackage = request.packageName.trim()
        val appId = UUID.randomUUID().toString()

        val tempDir = File(context.cacheDir, "build_$appId").apply { mkdirs() }
        val templateFile = File(tempDir, "template.apk")
        val unsignedApk = File(tempDir, "unsigned.apk")
        val outputFileName = "\${cleanPackage.replace('.', '_')}_\${System.currentTimeMillis()}.apk"
        val signedApk = File(repository.apksDir, outputFileName)
        val savedIconFile = File(repository.iconsDir, "$appId.png")

        try {
            onProgress("تجهيز قالب التطبيق...")
            copyTemplateFromAssets(templateFile)

            onProgress("معالجة الأيقونة بصيغة PNG...")
            val iconBytes = IconProcessor.loadAsPngBytes(context, request.iconUri, cleanName)
            FileOutputStream(savedIconFile).use { it.write(iconBytes) }

            onProgress("تعديل المانيفست الثنائي باستخدام ARSCLib...")
            val configJsonBytes = buildConfigJson(
                url = normalizedUrl,
                appName = cleanName,
                enableZoom = request.enableZoom,
                allowHttp = request.allowHttp
            )
            patchTemplateApk(
                inputApk = templateFile,
                outputUnsignedApk = unsignedApk,
                newPackageName = cleanPackage,
                newAppName = cleanName,
                configJsonBytes = configJsonBytes,
                iconPngBytes = iconBytes
            )

            onProgress("توقيع ملف APK (مخطط v1 و v2)...")
            val credentials = ApkSignerKeyStore.loadOrCreate(context)
            signApk(
                unsignedApk = unsignedApk,
                signedApk = signedApk,
                credentials = credentials
            )

            if (!signedApk.exists() || signedApk.length() == 0L) {
                throw IllegalStateException("فشل إنشاء ملف APK النهائي.")
            }

            val generated = GeneratedApp(
                id = appId,
                appName = cleanName,
                packageName = cleanPackage,
                url = normalizedUrl,
                apkPath = signedApk.absolutePath,
                iconPath = savedIconFile.absolutePath,
                sizeBytes = signedApk.length(),
                createdAtMillis = System.currentTimeMillis(),
                allowHttp = request.allowHttp,
                enableZoom = request.enableZoom
            )
            repository.save(generated)
            return generated
        } catch (e: Exception) {
            runCatching { signedApk.delete() }
            runCatching { savedIconFile.delete() }
            throw e
        } finally {
            runCatching { tempDir.deleteRecursively() }
        }
    }

    private fun copyTemplateFromAssets(destination: File) {
        try {
            context.assets.open(TEMPLATE_ASSET_NAME).use { input ->
                FileOutputStream(destination).use { output ->
                    input.copyTo(output)
                }
            }
        } catch (_: Exception) {
            throw IllegalStateException(
                "لم يتم العثور على template.apk داخل assets. أعد بناء المشروع عبر Gradle ليُنسخ القالب تلقائيًا."
            )
        }
        if (destination.length() == 0L) {
            throw IllegalStateException("ملف template.apk داخل assets فارغ أو تالف.")
        }
    }

    private fun buildConfigJson(
        url: String,
        appName: String,
        enableZoom: Boolean,
        allowHttp: Boolean
    ): ByteArray {
        val obj = JSONObject().apply {
            put("url", url)
            put("appName", appName)
            put("enableZoom", enableZoom)
            put("allowHttp", allowHttp)
        }
        return obj.toString(2).toByteArray(Charsets.UTF_8)
    }

    private fun patchTemplateApk(
        inputApk: File,
        outputUnsignedApk: File,
        newPackageName: String,
        newAppName: String,
        configJsonBytes: ByteArray,
        iconPngBytes: ByteArray
    ) {
        val apkModule = ApkModule.loadApkFile(inputApk)
        try {
            val manifest = apkModule.androidManifestBlock
                ?: throw IllegalStateException("تعذّرت قراءة AndroidManifest.xml الثنائي من القالب.")

            val oldPackageName = manifest.packageName?.trim().orEmpty()
            if (oldPackageName.isBlank()) {
                throw IllegalStateException("تعذّر تحديد اسم الحزمة الأصلي في القالب.")
            }

            // 1. تعديل اسم الحزمة
            manifest.setPackageName(newPackageName)

            // 2. تعديل الاسم الظاهر للتطبيق في <application>
            val appElement = manifest.applicationElement
                ?: throw IllegalStateException("عنصر <application> مفقود في مانيفست القالب.")
            val appLabelAttr = appElement.getOrCreateAndroidAttribute("label", android.R.attr.label)
            appLabelAttr.setValueAsString(newAppName)

            // 3. تعديل android:authorities لجميع عناصر <provider>
            val providers = appElement.listElements("provider")
            for (provider in providers) {
                rewriteProviderAuthorities(provider, oldPackageName, newPackageName)
            }

            // 4. تعديل android:label للأنشطة إن وُجدت
            val activities = appElement.listElements("activity")
            for (activity in activities) {
                val labelAttr = activity.searchAttributeByResourceId(android.R.attr.label)
                if (labelAttr != null) {
                    labelAttr.setValueAsString(newAppName)
                }
            }

            // 5. إعادة تسمية أذونات AndroidX المرتبطة باسم الحزمة القديم لتجنب تعارض التثبيت
            val manifestElement = manifest.manifestElement
            if (manifestElement != null) {
                for (permTag in listOf("permission", "uses-permission")) {
                    for (permElement in manifestElement.listElements(permTag)) {
                        val nameAttr = permElement.searchAttributeByResourceId(android.R.attr.name)
                            ?: continue
                        val currentName = nameAttr.valueAsString ?: continue
                        if (currentName.contains(oldPackageName)) {
                            nameAttr.setValueAsString(
                                currentName.replace(oldPackageName, newPackageName)
                            )
                        }
                    }
                }
            }

            manifest.refresh()

            // 6. استبدال assets/config.json
            val zipMap = apkModule.zipEntryMap
            zipMap.remove("assets/config.json")
            zipMap.add(ByteInputSource(configJsonBytes, "assets/config.json"))

            // 7. استبدال ملفات الأيقونة PNG
            val iconPaths = findIconPngPaths(apkModule)
            if (iconPaths.isEmpty()) {
                throw IllegalStateException("لم يُعثر على ملف أيقونة PNG داخل template.apk.")
            }
            for (path in iconPaths) {
                zipMap.remove(path)
                zipMap.add(ByteInputSource(iconPngBytes, path))
            }

            // 8. إزالة توقيعات القالب القديمة قبل إعادة التوقيع
            val metaInfToRemove = mutableListOf<String>()
            for (source in zipMap.toList()) {
                val name = source.alias
                if (name.startsWith("META-INF/", ignoreCase = true) &&
                    (name.endsWith(".SF", ignoreCase = true) ||
                        name.endsWith(".RSA", ignoreCase = true) ||
                        name.endsWith(".DSA", ignoreCase = true) ||
                        name.endsWith(".EC", ignoreCase = true) ||
                        name.equals("META-INF/MANIFEST.MF", ignoreCase = true))
                ) {
                    metaInfToRemove.add(name)
                }
            }
            for (entry in metaInfToRemove) {
                zipMap.remove(entry)
            }

            apkModule.refreshManifest()
            apkModule.refreshTable()
            apkModule.writeApk(outputUnsignedApk)
        } finally {
            apkModule.destroy()
        }
    }

    private fun rewriteProviderAuthorities(
        provider: ResXmlElement,
        oldPackageName: String,
        newPackageName: String
    ) {
        val authoritiesAttr = provider.searchAttributeByResourceId(android.R.attr.authorities)
            ?: return
        val current = authoritiesAttr.valueAsString ?: return
        val updated = current.split(';').joinToString(";") { part ->
            val trimmed = part.trim()
            when {
                trimmed.contains(oldPackageName) -> trimmed.replace(oldPackageName, newPackageName)
                trimmed.startsWith(".") -> "$newPackageName$trimmed"
                trimmed.isNotEmpty() -> "$newPackageName.\${trimmed.substringAfterLast('.')}"
                else -> trimmed
            }
        }
        authoritiesAttr.setValueAsString(updated)
    }

    private fun findIconPngPaths(apkModule: ApkModule): List<String> {
        val matches = linkedSetOf<String>()
        val zipMap = apkModule.zipEntryMap
        for (source in zipMap.toList()) {
            val alias = source.alias
            if (alias.startsWith("res/") &&
                alias.endsWith(".png", ignoreCase = true) &&
                alias.contains("ic_launcher", ignoreCase = true)
            ) {
                matches.add(alias)
            }
        }
        if (matches.isEmpty()) {
            // احتياطًا في حال إعادة تسمية المورد بواسطة أداة تقليص الموارد
            for (source in zipMap.toList()) {
                val alias = source.alias
                if (alias.startsWith("res/") && alias.endsWith(".png", ignoreCase = true)) {
                    matches.add(alias)
                }
            }
        }
        return matches.toList()
    }

    private fun signApk(
        unsignedApk: File,
        signedApk: File,
        credentials: SigningCredentials
    ) {
        val keyConfig = KeyConfig.Jca(credentials.privateKey)
        val signerConfig = ApkSigner.SignerConfig.Builder(
            "WEB2APK",
            keyConfig,
            listOf(credentials.certificate)
        ).build()

        val apkSigner = ApkSigner.Builder(listOf(signerConfig))
            .setInputApk(unsignedApk)
            .setOutputApk(signedApk)
            .setMinSdkVersion(24)
            .setV1SigningEnabled(true)
            .setV2SigningEnabled(true)
            .setV3SigningEnabled(false)
            .setAlignFileSize(true)
            .build()

        apkSigner.sign()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/util/ApkActions.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'تثبيت ملف APK عبر FileProvider وREQUEST_INSTALL_PACKAGES ومشاركته بأمان.',
    content: `package com.web2apk.builder.util

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import com.web2apk.builder.model.GeneratedApp
import java.io.File

object ApkActions {

    private fun authority(context: Context): String = "\${context.packageName}.fileprovider"

    fun installApk(context: Context, app: GeneratedApp): String? {
        val file = File(app.apkPath)
        if (!file.exists()) {
            return "ملف APK غير موجود على الجهاز؛ ربما تم حذفه."
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            !context.packageManager.canRequestPackageInstalls()
        ) {
            val settingsIntent = Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:\${context.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(settingsIntent)
            return "فعّل خيار السماح بتثبيت التطبيقات غير المعروفة لـ Web2APK ثم اضغط تثبيت مجددًا."
        }

        return try {
            val uri = FileProvider.getUriForFile(context, authority(context), file)
            val installIntent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(installIntent)
            null
        } catch (e: Exception) {
            "تعذّر فتح مثبّت الحزم: \${e.localizedMessage ?: "خطأ غير معروف"}"
        }
    }

    fun shareApk(context: Context, app: GeneratedApp): String? {
        val file = File(app.apkPath)
        if (!file.exists()) {
            return "ملف APK غير موجود للمشاركة."
        }

        return try {
            val uri = FileProvider.getUriForFile(context, authority(context), file)
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "application/vnd.android.package-archive"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_SUBJECT, "\${app.appName}.apk")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            val chooser = Intent.createChooser(shareIntent, "مشاركة \${app.appName}").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(chooser)
            null
        } catch (e: Exception) {
            "تعذّرت مشاركة الملف: \${e.localizedMessage ?: "خطأ غير معروف"}"
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/ui/MainViewModel.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'إدارة حالة الواجهة، التحقق المباشر من الحقول، تشغيل البناء على Dispatchers.IO، وإدارة القائمة.',
    content: `package com.web2apk.builder.ui

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.web2apk.builder.data.AppRepository
import com.web2apk.builder.engine.ApkBuilderEngine
import com.web2apk.builder.model.BuildRequest
import com.web2apk.builder.model.GeneratedApp
import com.web2apk.builder.model.InputValidator
import com.web2apk.builder.util.ApkActions
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

data class MainUiState(
    val url: String = "",
    val appName: String = "",
    val packageName: String = "com.myapps.website",
    val iconUri: Uri? = null,
    val allowHttp: Boolean = true,
    val enableZoom: Boolean = false,
    val urlError: String? = null,
    val appNameError: String? = null,
    val packageError: String? = null,
    val isBuilding: Boolean = false,
    val progressMessage: String = "",
    val statusMessage: String? = null,
    val errorMessage: String? = null,
    val apps: List<GeneratedApp> = emptyList(),
    val selectedTab: Int = 0
)

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = AppRepository(application)
    private val builderEngine = ApkBuilderEngine(application, repository)

    private val _uiState = MutableStateFlow(MainUiState(apps = repository.loadAll()))
    val uiState: StateFlow<MainUiState> = _uiState.asStateFlow()

    fun updateUrl(value: String) {
        _uiState.update { state ->
            state.copy(
                url = value,
                urlError = if (value.isNotBlank()) InputValidator.validateUrl(value, state.allowHttp) else null,
                errorMessage = null
            )
        }
    }

    fun updateAppName(value: String) {
        _uiState.update { state ->
            state.copy(
                appName = value,
                appNameError = if (value.isNotBlank()) InputValidator.validateAppName(value) else null,
                errorMessage = null
            )
        }
    }

    fun updatePackageName(value: String) {
        _uiState.update { state ->
            state.copy(
                packageName = value,
                packageError = if (value.isNotBlank()) InputValidator.validatePackageName(value) else null,
                errorMessage = null
            )
        }
    }

    fun updateIconUri(uri: Uri?) {
        _uiState.update { it.copy(iconUri = uri) }
    }

    fun updateAllowHttp(enabled: Boolean) {
        _uiState.update { state ->
            state.copy(
                allowHttp = enabled,
                urlError = if (state.url.isNotBlank()) InputValidator.validateUrl(state.url, enabled) else null
            )
        }
    }

    fun updateEnableZoom(enabled: Boolean) {
        _uiState.update { it.copy(enableZoom = enabled) }
    }

    fun selectTab(index: Int) {
        _uiState.update { it.copy(selectedTab = index, errorMessage = null, statusMessage = null) }
    }

    fun dismissBanner() {
        _uiState.update { it.copy(errorMessage = null, statusMessage = null) }
    }

    fun buildApk() {
        val current = _uiState.value
        val urlErr = InputValidator.validateUrl(current.url, current.allowHttp)
        val nameErr = InputValidator.validateAppName(current.appName)
        val pkgErr = InputValidator.validatePackageName(current.packageName)

        if (urlErr != null || nameErr != null || pkgErr != null) {
            _uiState.update {
                it.copy(
                    urlError = urlErr,
                    appNameError = nameErr,
                    packageError = pkgErr,
                    errorMessage = "يرجى تصحيح الحقول المحددة قبل إنشاء التطبيق."
                )
            }
            return
        }

        _uiState.update {
            it.copy(
                isBuilding = true,
                progressMessage = "بدء إنشاء ملف APK...",
                errorMessage = null,
                statusMessage = null
            )
        }

        val request = BuildRequest(
            url = current.url,
            appName = current.appName,
            packageName = current.packageName,
            iconUri = current.iconUri,
            allowHttp = current.allowHttp,
            enableZoom = current.enableZoom
        )

        viewModelScope.launch {
            try {
                val created = withContext(Dispatchers.IO) {
                    builderEngine.build(request) { step ->
                        _uiState.update { it.copy(progressMessage = step) }
                    }
                }
                val updatedList = withContext(Dispatchers.IO) { repository.loadAll() }
                _uiState.update {
                    it.copy(
                        isBuilding = false,
                        progressMessage = "",
                        apps = updatedList,
                        selectedTab = 1,
                        statusMessage = "تم إنشاء التطبيق '\${created.appName}' وتوقيعه بنجاح."
                    )
                }
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(
                        isBuilding = false,
                        progressMessage = "",
                        errorMessage = e.localizedMessage ?: "حدث خطأ غير متوقع أثناء بناء APK."
                    )
                }
            }
        }
    }

    fun installApp(app: GeneratedApp) {
        val message = ApkActions.installApk(getApplication(), app)
        if (message != null) {
            _uiState.update { it.copy(errorMessage = message) }
        }
    }

    fun shareApp(app: GeneratedApp) {
        val message = ApkActions.shareApk(getApplication(), app)
        if (message != null) {
            _uiState.update { it.copy(errorMessage = message) }
        }
    }

    fun deleteApp(app: GeneratedApp) {
        viewModelScope.launch {
            withContext(Dispatchers.IO) {
                repository.delete(app)
            }
            val updatedList = withContext(Dispatchers.IO) { repository.loadAll() }
            _uiState.update {
                it.copy(
                    apps = updatedList,
                    statusMessage = "تم حذف '\${app.appName}'."
                )
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/web2apk/builder/ui/Web2ApkScreen.kt',
    module: 'app',
    language: 'kotlin',
    summary: 'واجهة Jetpack Compose + Material 3 العربية RTL: منشئ APK ومدير التطبيقات المُنشأة.',
    content: `package com.web2apk.builder.ui

import android.graphics.BitmapFactory
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AddBox
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.InstallMobile
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.web2apk.builder.model.GeneratedApp
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun Web2ApkApp(viewModel: MainViewModel = viewModel()) {
    val state by viewModel.uiState.collectAsState()
    var pendingDelete by remember { mutableStateOf<GeneratedApp?>(null) }

    val iconPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            viewModel.updateIconUri(uri)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = if (state.selectedTab == 0) "Web2APK" else "التطبيقات المُنشأة",
                        fontWeight = FontWeight.Bold
                    )
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface,
                    titleContentColor = MaterialTheme.colorScheme.onSurface
                )
            )
        },
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                NavigationBarItem(
                    selected = state.selectedTab == 0,
                    onClick = { viewModel.selectTab(0) },
                    icon = { Icon(Icons.Rounded.AddBox, contentDescription = null) },
                    label = { Text("إنشاء تطبيق") }
                )
                NavigationBarItem(
                    selected = state.selectedTab == 1,
                    onClick = { viewModel.selectTab(1) },
                    icon = { Icon(Icons.Rounded.Apps, contentDescription = null) },
                    label = { Text("المدير (\${state.apps.size})") }
                )
            }
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background)
        ) {
            state.errorMessage?.let { msg ->
                FeedbackBanner(
                    message = msg,
                    isError = true,
                    onDismiss = viewModel::dismissBanner
                )
            }
            state.statusMessage?.let { msg ->
                FeedbackBanner(
                    message = msg,
                    isError = false,
                    onDismiss = viewModel::dismissBanner
                )
            }

            if (state.selectedTab == 0) {
                BuilderFormScreen(
                    state = state,
                    onUrlChange = viewModel::updateUrl,
                    onAppNameChange = viewModel::updateAppName,
                    onPackageNameChange = viewModel::updatePackageName,
                    onPickIcon = {
                        iconPickerLauncher.launch(
                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                        )
                    },
                    onClearIcon = { viewModel.updateIconUri(null) },
                    onAllowHttpChange = viewModel::updateAllowHttp,
                    onEnableZoomChange = viewModel::updateEnableZoom,
                    onBuildClick = viewModel::buildApk
                )
            } else {
                AppsManagerScreen(
                    apps = state.apps,
                    onInstall = viewModel::installApp,
                    onShare = viewModel::shareApp,
                    onDeleteRequest = { pendingDelete = it },
                    onCreateFirst = { viewModel.selectTab(0) }
                )
            }
        }
    }

    pendingDelete?.let { app ->
        AlertDialog(
            onDismissRequest = { pendingDelete = null },
            title = { Text("حذف التطبيق") },
            text = { Text("هل تريد حذف ملف APK الخاص بـ '\${app.appName}' نهائيًا من الجهاز؟") },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.deleteApp(app)
                        pendingDelete = null
                    }
                ) {
                    Text("حذف", color = MaterialTheme.colorScheme.error)
                }
            },
            dismissButton = {
                TextButton(onClick = { pendingDelete = null }) {
                    Text("إلغاء")
                }
            }
        )
    }

    if (state.isBuilding) {
        AlertDialog(
            onDismissRequest = {},
            title = { Text("جارٍ إنشاء ملف APK") },
            text = {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    CircularProgressIndicator(modifier = Modifier.size(28.dp))
                    Text(
                        text = state.progressMessage.ifBlank { "يرجى الانتظار..." },
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            },
            confirmButton = {}
        )
    }
}

@Composable
private fun FeedbackBanner(
    message: String,
    isError: Boolean,
    onDismiss: () -> Unit
) {
    val bg = if (isError) MaterialTheme.colorScheme.errorContainer else MaterialTheme.colorScheme.primaryContainer
    val fg = if (isError) MaterialTheme.colorScheme.onErrorContainer else MaterialTheme.colorScheme.onPrimaryContainer
    val icon = if (isError) Icons.Rounded.ErrorOutline else Icons.Rounded.CheckCircle

    Surface(
        color = bg,
        contentColor = fg,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp),
        shape = RoundedCornerShape(12.dp)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp))
            Text(
                text = message,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.weight(1f)
            )
            TextButton(onClick = onDismiss) {
                Text("إغلاق", color = fg)
            }
        }
    }
}

@Composable
private fun BuilderFormScreen(
    state: MainUiState,
    onUrlChange: (String) -> Unit,
    onAppNameChange: (String) -> Unit,
    onPackageNameChange: (String) -> Unit,
    onPickIcon: () -> Unit,
    onClearIcon: () -> Unit,
    onAllowHttpChange: (Boolean) -> Unit,
    onEnableZoomChange: (Boolean) -> Unit,
    onBuildClick: () -> Unit
) {
    val context = LocalContext.current
    val previewBitmap = remember(state.iconUri) {
        state.iconUri?.let { uri ->
            runCatching {
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    BitmapFactory.decodeStream(stream)?.asImageBitmap()
                }
            }.getOrNull()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "حوّل أي رابط موقع أو خادم محلي إلى تطبيق أندرويد مستقل وموقّع مباشرة على هاتفك.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(68.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(MaterialTheme.colorScheme.surfaceVariant)
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(16.dp))
                            .clickable(onClick = onPickIcon),
                        contentAlignment = Alignment.Center
                    ) {
                        if (previewBitmap != null) {
                            Image(
                                bitmap = previewBitmap,
                                contentDescription = "أيقونة التطبيق",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize()
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.Image,
                                contentDescription = "اختيار أيقونة",
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.size(28.dp)
                            )
                        }
                    }

                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "أيقونة التطبيق (PNG)",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold
                        )
                        Spacer(Modifier.height(4.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(onClick = onPickIcon) {
                                Text(if (previewBitmap == null) "اختيار صورة" else "تغيير")
                            }
                            if (previewBitmap != null) {
                                TextButton(onClick = onClearIcon) {
                                    Text("إزالة")
                                }
                            }
                        }
                    }
                }

                HorizontalDivider()

                OutlinedTextField(
                    value = state.url,
                    onValueChange = onUrlChange,
                    label = { Text("رابط الموقع") },
                    placeholder = { Text("https://example.com أو http://192.168.1.5:8080") },
                    isError = state.urlError != null,
                    supportingText = state.urlError?.let { { Text(it) } },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedTextField(
                    value = state.appName,
                    onValueChange = onAppNameChange,
                    label = { Text("اسم التطبيق") },
                    placeholder = { Text("مثال: متجري") },
                    isError = state.appNameError != null,
                    supportingText = state.appNameError?.let { { Text(it) } },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedTextField(
                    value = state.packageName,
                    onValueChange = onPackageNameChange,
                    label = { Text("اسم الحزمة (Package Name)") },
                    placeholder = { Text("com.example.myapp") },
                    isError = state.packageError != null,
                    supportingText = {
                        Text(
                            state.packageError ?: "مثال: com.company.portal — يجب أن يكون فريدًا لتثبيت التطبيق."
                        )
                    },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("دعم روابط http المحلية", fontWeight = FontWeight.Medium)
                        Text(
                            "يسمح بفتح localhost و192.168.x.x وروابط HTTP.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Switch(checked = state.allowHttp, onCheckedChange = onAllowHttpChange)
                }

                HorizontalDivider()

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("تفعيل التكبير باللمس", fontWeight = FontWeight.Medium)
                        Text(
                            "يتيح للمستخدم التكبير والتصغير داخل WebView.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Switch(checked = state.enableZoom, onCheckedChange = onEnableZoomChange)
                }
            }
        }

        Button(
            onClick = onBuildClick,
            enabled = !state.isBuilding,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text(
                text = "إنشاء وتوقيع ملف APK",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
private fun AppsManagerScreen(
    apps: List<GeneratedApp>,
    onInstall: (GeneratedApp) -> Unit,
    onShare: (GeneratedApp) -> Unit,
    onDeleteRequest: (GeneratedApp) -> Unit,
    onCreateFirst: () -> Unit
) {
    if (apps.isEmpty()) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = "لا توجد تطبيقات مُنشأة بعد",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = "أدخل رابط موقع وأنشئ أول ملف APK مستقل لتظهر هنا خيارات التثبيت والمشاركة والحذف.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(Modifier.height(20.dp))
            Button(onClick = onCreateFirst) {
                Text("إنشاء أول تطبيق")
            }
        }
        return
    }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        items(apps, key = { it.id }) { app ->
            GeneratedAppCard(
                app = app,
                onInstall = { onInstall(app) },
                onShare = { onShare(app) },
                onDelete = { onDeleteRequest(app) }
            )
        }
    }
}

@Composable
private fun GeneratedAppCard(
    app: GeneratedApp,
    onInstall: () -> Unit,
    onShare: () -> Unit,
    onDelete: () -> Unit
) {
    val context = LocalContext.current
    val dateFormat = remember { SimpleDateFormat("yyyy/MM/dd HH:mm", Locale.getDefault()) }
    val iconBitmap = remember(app.iconPath) {
        app.iconPath?.let { path ->
            val file = File(path)
            if (file.exists()) {
                runCatching { BitmapFactory.decodeFile(path)?.asImageBitmap() }.getOrNull()
            } else null
        }
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(16.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(52.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.primaryContainer),
                    contentAlignment = Alignment.Center
                ) {
                    if (iconBitmap != null) {
                        Image(
                            bitmap = iconBitmap,
                            contentDescription = app.appName,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                    } else {
                        Text(
                            text = app.appName.firstOrNull()?.toString() ?: "W",
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                    }
                }

                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = app.appName,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = app.packageName,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = "\${app.formattedSize(context)} · \${dateFormat.format(Date(app.createdAtMillis))}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Spacer(Modifier.height(10.dp))
            Text(
                text = app.url,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.primary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )

            Spacer(Modifier.height(12.dp))
            HorizontalDivider()
            Spacer(Modifier.height(8.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Button(
                    onClick = onInstall,
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Rounded.InstallMobile, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("تثبيت")
                }

                OutlinedButton(
                    onClick = onShare,
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Rounded.Share, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("مشاركة")
                }

                IconButton(onClick = onDelete) {
                    Icon(
                        imageVector = Icons.Rounded.Delete,
                        contentDescription = "حذف",
                        tint = MaterialTheme.colorScheme.error
                    )
                }
            }
        }
    }
}
`,
  },
];
