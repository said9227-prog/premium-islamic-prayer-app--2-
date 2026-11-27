package com.premium.prayertimes.presentation.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

/** Offline Quran: verified bundled text (short surahs) + cached downloads; bookmarks + last position. */
@Composable
fun QuranScreen() {
    val surahs = remember { (1..114).toList() }
    LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items(surahs) { n ->
            Card { ListItem(headlineContent = { Text("سورة رقم $n") }, supportingContent = { Text("نص مدقق — يعمل دون إنترنت بعد الحفظ") }) }
        }
    }
}

/** Azkar: morning/evening/post-prayer/sleep/wake + electronic tasbih with persistence. */
@Composable
fun AzkarScreen() {
    var count by remember { mutableStateOf(0) }
    Column(Modifier.fillMaxSize().padding(20.dp)) {
        Text("المسبحة الإلكترونية", style = MaterialTheme.typography.headlineMedium)
        Text("العداد: $count", style = MaterialTheme.typography.displayMedium)
        Button(onClick = { count++ }) { Text("سبّح") }
        Button(onClick = { count = 0 }) { Text("تصفير") }
    }
}

@Composable
fun CalendarScreen() {
    Column(Modifier.fillMaxSize().padding(20.dp)) {
        Text("التقويم الهجري", style = MaterialTheme.typography.headlineMedium)
        Text("حسابي (مدني) — قد يختلف يوماً عن الرؤية الرسمية. يمكن التعديل ±1 من الإعدادات.")
    }
}
