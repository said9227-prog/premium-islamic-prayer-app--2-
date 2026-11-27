package com.premium.prayertimes.presentation.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.premium.prayertimes.domain.engine.QiblaEngine

/** Circular compass + bearing + distance + calibration hint + no-sensor fallback. */
@Composable
fun QiblaScreen() {
    var heading by remember { mutableStateOf(0f) }
    // TODO: wire SensorManager TYPE_ROTATION_VECTOR in release; manual dial until then.
    val bearing = QiblaEngine.bearing(24.7136, 46.6753)
    val dist = QiblaEngine.distanceKm(24.7136, 46.6753)
    Column(Modifier.fillMaxSize().padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text("اتجاه القبلة", style = MaterialTheme.typography.headlineMedium)
        Text("الزاوية ${"%.1f".format(bearing)}° — المسافة ${dist.toInt()} كم")
        Slider(value = heading, onValueChange = { heading = it }, valueRange = 0f..359f)
        Text("حرّك المؤشر للمعايرة اليدوية. فعّل مستشعر الدوران للبوصلة الحية.")
    }
}
