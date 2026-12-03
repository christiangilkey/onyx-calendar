package com.onyxcalendar.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.graphics.Outline;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.util.TypedValue;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewOutlineProvider;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Warrior of the day (1.154.0), a lock-screen part: a picture of a warrior and a quote, both new each day.
 * The pictures (93, public domain or CC0, from Wikimedia Commons) and the quotes (each with a known
 * source) ship in the app, in assets/warriors (warriors.json lists them), so it shows with no network
 * and no PC. The picture goes by the day; the quote comes from the picture's tradition where there is
 * one (Musashi with a samurai, the Hávamál with a Viking), or from the ones for any day.
 */
final class WarriorPart {
    private static final int TEXT = 0xFFF4F4F6, MUTED = 0xFFA4A8B4, AMBER = 0xFFF5B83D, CARD = 0xD914161C;

    private final Context ctx;
    final LinearLayout root;
    private final Pic pic;
    private final TextView quote, who, caption;
    private JSONArray images, quotes;
    private long shownDay = Long.MIN_VALUE;

    WarriorPart(Context ctx) {
        this.ctx = ctx;
        root = new LinearLayout(ctx);
        root.setOrientation(LinearLayout.VERTICAL);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(CARD);
        bg.setCornerRadius(dp(18));
        root.setBackground(bg);
        root.setOutlineProvider(new ViewOutlineProvider() {
            @Override public void getOutline(View v, Outline o) { o.setRoundRect(0, 0, v.getWidth(), v.getHeight(), dp(18)); }
        });
        root.setClipToOutline(true);

        pic = new Pic(ctx);
        root.addView(pic, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        LinearLayout words = new LinearLayout(ctx);
        words.setOrientation(LinearLayout.VERTICAL);
        words.setPadding(dp(16), dp(12), dp(16), dp(14));
        quote = text(16, TEXT);
        quote.setTypeface(Typeface.create(Typeface.SERIF, Typeface.NORMAL));
        quote.setLineSpacing(0, 1.18f);
        who = text(12.5f, AMBER);
        who.setTypeface(Typeface.DEFAULT_BOLD);
        caption = text(11, MUTED);
        words.addView(quote);
        LinearLayout.LayoutParams w = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        w.topMargin = dp(6);
        words.addView(who, w);
        LinearLayout.LayoutParams c = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        c.topMargin = dp(8);
        words.addView(caption, c);
        root.addView(words);
        LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        rp.topMargin = dp(12);
        root.setLayoutParams(rp);
    }

    /** Drawn each time the panel shows; a new picture and quote once the day has turned. */
    void render() {
        long day = LocalDate.now().toEpochDay();
        if (day == shownDay) return;
        if (!load()) { root.setVisibility(View.GONE); return; }
        JSONObject img = images.optJSONObject((int) Math.floorMod(day, (long) images.length()));
        JSONObject q = pickQuote(day, img.optString("tradition"));
        Bitmap b = null;
        try (InputStream in = ctx.getAssets().open("warriors/" + img.optString("file"))) {
            b = BitmapFactory.decodeStream(in);
        } catch (Exception ignored) {
            // a picture that can't be read: the words alone
        }
        pic.set(b, "top".equals(img.optString("focus")));
        pic.setVisibility(b == null ? View.GONE : View.VISIBLE);
        quote.setText("“" + q.optString("text") + "”");
        String from = q.optString("from");
        who.setText(q.optString("who") + (from.isEmpty() ? "" : "  ·  " + from));
        String date = img.optString("date");
        caption.setText(img.optString("title") + "  ·  " + img.optString("artist") + (date.isEmpty() ? "" : ", " + date));
        shownDay = day;
    }

    /** One of the quotes for the picture's tradition or for any day, a different one from day to day. */
    private JSONObject pickQuote(long day, String tradition) {
        // Two days in three, one of the picture's own tradition's (Musashi with a samurai), when it has some.
        List<JSONObject> own = new ArrayList<>(), any = new ArrayList<>();
        for (int i = 0; i < quotes.length(); i++) {
            JSONObject q = quotes.optJSONObject(i);
            if (!tradition.isEmpty() && tradition.equals(q.optString("tradition"))) own.add(q);
            if (!q.optBoolean("only")) any.add(q); // "only": said in one setting (Leonidas, the Hávamál)
        }
        if (!own.isEmpty() && Math.floorMod(day, 3L) != 0) return own.get((int) Math.floorMod(day / 3, (long) own.size()));
        // Otherwise a walk through all the rest that meets every one before any comes back.
        int n = any.size();
        int step = 7;
        while (gcd(step, n) != 1) step++;
        return any.get((int) Math.floorMod(day * step, (long) n));
    }

    private static int gcd(int a, int b) {
        return b == 0 ? a : gcd(b, a % b);
    }

    private boolean load() {
        if (images != null) return images.length() > 0 && quotes.length() > 0;
        try (InputStream in = ctx.getAssets().open("warriors/warriors.json")) {
            byte[] all = new byte[in.available()];
            int at = 0, n;
            while (at < all.length && (n = in.read(all, at, all.length - at)) > 0) at += n;
            JSONObject j = new JSONObject(new String(all, 0, at, StandardCharsets.UTF_8));
            images = j.optJSONArray("images");
            quotes = j.optJSONArray("quotes");
        } catch (Exception e) {
            images = new JSONArray();
            quotes = new JSONArray();
        }
        if (images == null) images = new JSONArray();
        if (quotes == null) quotes = new JSONArray();
        return images.length() > 0 && quotes.length() > 0;
    }

    private TextView text(float sp, int color) {
        TextView t = new TextView(ctx);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        return t;
    }

    private int dp(float v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, ctx.getResources().getDisplayMetrics()));
    }

    /** The picture, 16:10, filling its width: cropped to the middle, or kept to the top for a standing portrait. */
    private static final class Pic extends ImageView {
        private Bitmap bitmap;
        private boolean top;

        Pic(Context ctx) {
            super(ctx);
            setScaleType(ScaleType.CENTER_CROP);
        }

        void set(Bitmap b, boolean keepTop) {
            bitmap = b;
            top = keepTop;
            setScaleType(keepTop ? ScaleType.MATRIX : ScaleType.CENTER_CROP);
            setImageBitmap(b);
            place();
        }

        @Override
        protected void onMeasure(int w, int h) {
            int width = MeasureSpec.getSize(w);
            setMeasuredDimension(width, width * 10 / 16);
        }

        @Override
        protected void onSizeChanged(int w, int h, int ow, int oh) {
            super.onSizeChanged(w, h, ow, oh);
            place();
        }

        private void place() {
            if (!top || bitmap == null || getWidth() == 0) return;
            float s = Math.max(getWidth() / (float) bitmap.getWidth(), getHeight() / (float) bitmap.getHeight());
            Matrix m = new Matrix();
            m.setScale(s, s);
            m.postTranslate((getWidth() - bitmap.getWidth() * s) / 2f, 0);
            setImageMatrix(m);
        }
    }
}
