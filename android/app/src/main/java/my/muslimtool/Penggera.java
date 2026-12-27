package my.muslimtool;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Menyimpan jadual 60 hari daripada aplikasi dan memasang satu penggera pada satu masa. */
public class Penggera extends BroadcastReceiver {
    static final String BUNYI = "my.muslimtool.WAKTU";

    static SharedPreferences simpanan(Context c) { return c.getSharedPreferences("jadual", Context.MODE_PRIVATE); }
    static JSONObject data(Context c) {
        try { return new JSONObject(simpanan(c).getString("json", "{}")); } catch (Exception e) { return new JSONObject(); }
    }
    static void simpan(Context c, String json) {
        try { new JSONObject(json); } catch (Exception e) { return; }
        simpanan(c).edit().putString("json", json).apply();
        pasang(c); Widget.kemas(c);
    }

    @Override public void onReceive(Context c, Intent i) {
        if (BUNYI.equals(i.getAction())) tunjuk(c);
        pasang(c); Widget.kemas(c);
    }

    private static void tunjuk(Context c) {
        long kini = System.currentTimeMillis(), akhir = simpanan(c).getLong("akhir", 0);
        JSONArray n = data(c).optJSONArray("notif"); if (n == null) return;
        NotificationManager m = c.getSystemService(NotificationManager.class);
        NotificationChannel s = new NotificationChannel("solat", "Waktu solat", NotificationManager.IMPORTANCE_HIGH);
        s.setDescription("Peringatan apabila masuk waktu solat"); s.enableVibration(true); m.createNotificationChannel(s);
        for (int k = 0; k < n.length(); k++) {
            JSONObject x = n.optJSONObject(k); long t = x.optLong("t");
            if (t <= akhir || t > kini + 5000 || t < kini - 600000) continue;
            PendingIntent p = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            m.notify(1, new Notification.Builder(c, "solat").setSmallIcon(R.drawable.ic_notif).setColor(0xFF0F569B).setContentTitle(x.optString("a")).setContentText(x.optString("b")).setCategory(Notification.CATEGORY_ALARM).setAutoCancel(true).setContentIntent(p).build());
            simpanan(c).edit().putLong("akhir", t).apply();
        }
    }

    private static long seterusnya(JSONArray a, long kini) {
        long m = Long.MAX_VALUE; if (a == null) return m;
        for (int k = 0; k < a.length(); k++) { long t = a.optJSONObject(k).optLong("t"); if (t > kini && t < m) m = t; }
        return m;
    }
    static void pasang(Context c) {
        JSONObject d = data(c); long kini = System.currentTimeMillis() + 1000;
        long t = Math.min(seterusnya(d.optJSONArray("notif"), kini), seterusnya(d.optJSONArray("waktu"), kini));
        AlarmManager a = c.getSystemService(AlarmManager.class);
        PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Penggera.class).setAction(BUNYI), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        a.cancel(p); if (t == Long.MAX_VALUE) return;
        if (Build.VERSION.SDK_INT < 31 || a.canScheduleExactAlarms()) a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
        else a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
    }
}
