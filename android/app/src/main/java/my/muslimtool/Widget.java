package my.muslimtool;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

public class Widget extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] id) { kemas(c); }

    static void kemas(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] id = m.getAppWidgetIds(new ComponentName(c, Widget.class)); if (id.length == 0) return;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        JSONObject d = Penggera.data(c); JSONArray w = d.optJSONArray("waktu"); long kini = System.currentTimeMillis();
        int k = 0; if (w != null) while (k < w.length() && w.optJSONObject(k).optLong("t") <= kini) k++;
        if (w == null || k >= w.length()) {
            v.setTextViewText(R.id.nama, "Muslim Tool"); v.setTextViewText(R.id.jam, "Buka aplikasi"); v.setTextViewText(R.id.lokasi, "untuk memuat waktu solat"); v.setTextViewText(R.id.lain, "");
        } else {
            JSONObject n = w.optJSONObject(k); StringBuilder s = new StringBuilder();
            for (int i = k + 1; i < Math.min(k + 4, w.length()); i++) { if (s.length() > 0) s.append("    "); s.append(w.optJSONObject(i).optString("n")).append(' ').append(w.optJSONObject(i).optString("j").split(" ")[0]); }
            v.setTextViewText(R.id.nama, n.optString("n")); v.setTextViewText(R.id.jam, n.optString("j")); v.setTextViewText(R.id.lokasi, d.optString("nama")); v.setTextViewText(R.id.lain, s);
        }
        v.setOnClickPendingIntent(R.id.akar, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        m.updateAppWidget(id, v);
    }
}
