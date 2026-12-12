package local.familia.casadoozie;

import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.List;
import java.util.Set;

@CapacitorPlugin(name = "Voz")
public class VozPlugin extends Plugin {

    private static final List<String> PAISES_PREFERIDOS = List.of("MX", "US", "419", "AR", "CL", "CO", "ES");

    private TextToSpeech tts;
    private boolean lista = false;

    @Override
    public void load() {
        tts = new TextToSpeech(getContext(), (estado) -> {
            lista = estado == TextToSpeech.SUCCESS && elegirVozEnEspanol();
            JSObject datos = new JSObject();
            datos.put("disponible", lista);
            notifyListeners("lista", datos, true);
        });
    }

    // Only voices installed on the tablet: network voices would send the game text to an outside server.
    private boolean elegirVozEnEspanol() {
        Set<Voice> voces = tts.getVoices();
        if (voces == null) return false;
        Voice mejor = null;
        int mejorRango = Integer.MAX_VALUE;
        for (Voice voz : voces) {
            if (!"es".equals(voz.getLocale().getLanguage()) || voz.isNetworkConnectionRequired()) continue;
            if (voz.getFeatures() != null && voz.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
            int rango = PAISES_PREFERIDOS.indexOf(voz.getLocale().getCountry());
            if (rango < 0) rango = PAISES_PREFERIDOS.size();
            if (rango < mejorRango) {
                mejor = voz;
                mejorRango = rango;
            }
        }
        if (mejor == null) return false;
        tts.setVoice(mejor);
        tts.setSpeechRate(0.92f);
        tts.setPitch(1.1f);
        return true;
    }

    @PluginMethod
    public void disponible(PluginCall call) {
        JSObject resultado = new JSObject();
        resultado.put("disponible", lista);
        call.resolve(resultado);
    }

    @PluginMethod
    public void hablar(PluginCall call) {
        if (lista) tts.speak(call.getString("texto", ""), TextToSpeech.QUEUE_FLUSH, null, "juego");
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) tts.shutdown();
    }
}
