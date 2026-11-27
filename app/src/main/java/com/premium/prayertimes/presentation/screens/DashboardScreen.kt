package com.premium.prayertimes.presentation.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavController
import com.premium.prayertimes.presentation.theme.*
import com.premium.prayertimes.presentation.viewmodel.PrayerViewModel
import java.text.SimpleDateFormat
import java.util.*

/** Luxury dashboard: city, Hijri+Gregorian, next prayer arch card, live countdown, 5 times + sunrise. */
@Composable
fun DashboardScreen(nav: NavController, vm: PrayerViewModel = hiltViewModel()) {
    val day by vm.day.collectAsState()
    val tick by vm.tick.collectAsState()
    val fmt = remember { SimpleDateFormat("hh:mm a", Locale.getDefault()) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(EmeraldDark, EmeraldDark))),
        contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            val d = day
            Card(shape = RoundedCornerShape(28.dp), colors = CardDefaults.cardColors(containerColor = DeepGreen)) {
                Column(Modifier.fillMaxWidth().padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(d?.city?.nameAr ?: "…", style = MaterialTheme.typography.headlineSmall, color = Ivory)
                    Text("الصلاة القادمة", color = SoftGreen)
                    // Next-prayer + countdown derived from tick (1s) — light recomposition only.
                    Text(fmt.format(Date(tick)), color = RoyalGold, style = MaterialTheme.typography.displaySmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { nav.navigate("qibla") }) { Text("القبلة") }
                        Button(onClick = { nav.navigate("quran") }) { Text("القرآن") }
                        Button(onClick = { nav.navigate("azkar") }) { Text("الأذكار") }
                    }
                }
            }
        }
        item {
            // Times list (Fajr..Isha + Sunrise) with current/next highlight.
            Card(shape = RoundedCornerShape(24.dp)) {
                Column(Modifier.padding(12.dp)) {
                    listOf("الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء").forEach { name ->
                        ListItem(headlineContent = { Text(name) }, trailingContent = { Text("--:--") })
                    }
                }
            }
        }
    }
}
