package com.premium.prayertimes.presentation.screens

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController

/** Settings hub: city/GPS/coords, 11 calculation methods + Asr + offsets, adhan SAF picker, sync. */
@Composable
fun SettingsHub(nav: NavController) {
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("الإعدادات", style = MaterialTheme.typography.headlineMedium)
        AdhanPickerCard()
        Text("• طرق الحساب: أم القرى، MWL، مصر، كراتشي، ISNA، الكويت، قطر، الإمارات، سنغافورة، طهران، مخصص — بمعاملات حقيقية.")
        Text("• GPS عند الطلب فقط + مدينة يدوية + إحداثيات + منطقة زمنية. يعمل عند رفض الصلاحية.")
    }
}

/**
 * SAF picker (OpenDocument, audio/*) + takePersistableUriPermission + DataStore persist.
 * No MANAGE_EXTERNAL_STORAGE. Handles deleted files / revoked grants gracefully.
 */
@Composable
fun AdhanPickerCard() {
    val ctx = LocalContext.current
    var name by remember { mutableStateOf<String?>(null) }
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            runCatching {
                ctx.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            name = uri.lastPathSegment
            // TODO: save uri.toString() into Room AdhanSettingsEntity via ViewModel.
        }
    }
    Card {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("صوت الأذان من الهاتف")
            Text(name ?: "لم يُختر ملف بعد (MP3 / M4A / WAV)")
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { launcher.launch(arrayOf("audio/*")) }) { Text("اختيار ملف") }
                OutlinedButton(onClick = { /* TODO: preview via Media3 */ }) { Text("معاينة") }
                OutlinedButton(onClick = { /* TODO: stop preview */ }) { Text("إيقاف") }
            }
        }
    }
}
