package io.github.leoemfs.mykhaos;

import android.accounts.Account;
import android.app.PendingIntent;
import android.content.Intent;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.AuthorizationClient;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.ClearTokenRequest;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.common.api.Scope;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONException;

/**
 * N4 parte 1: a conta Google pelo próprio Android (o Google não aceita login dentro de um app que mostra páginas).
 * O app é reconhecido pelo nome do pacote e pela impressão da chave de assinatura, cadastrados no painel do Google,
 * no mesmo projeto do site: por isso enxerga a mesma pasta escondida do Drive. Nenhum segredo fica aqui.
 *
 * Quem chama é src/contaAndroid.ts. Erros: JANELA, CANCELADO, SEM_INTERNET, OCUPADO, RECUSADO ou ERRO.
 */
@CapacitorPlugin(name = "ContaGoogle")
public class ContaGooglePlugin extends Plugin {

    /** Os dois jeitos de o Google avisar que a pessoa fechou a janela. */
    private static final int LOGIN_CANCELADO = 12501;

    private ActivityResultLauncher<IntentSenderRequest> janela;
    /** Pedido esperando a pessoa responder na janela do Google. */
    private PluginCall esperando;

    @Override
    public void load() {
        janela = bridge.registerForActivityResult(new ActivityResultContracts.StartIntentSenderForResult(), this::voltouDaJanela);
    }

    private AuthorizationClient cliente() {
        return Identity.getAuthorizationClient(getActivity());
    }

    /** Pede o acesso. Com `janela: false`, só devolve o que já foi permitido, sem mostrar nada. */
    @PluginMethod
    public void entrar(PluginCall call) {
        List<Scope> permissoes = new ArrayList<>();
        try {
            JSArray lista = call.getArray("scopes", new JSArray());
            for (Object s : lista.toList()) permissoes.add(new Scope(String.valueOf(s)));
        } catch (JSONException e) {
            call.reject("Lista de permissões inválida", "ERRO", e);
            return;
        }
        if (permissoes.isEmpty()) {
            call.reject("Faltou dizer as permissões", "ERRO");
            return;
        }
        AuthorizationRequest.Builder pedido = AuthorizationRequest.builder().setRequestedScopes(permissoes);
        String email = call.getString("email", "");
        // Escolher a conta: ao entrar e no "Esqueci o PIN". A janela do Google sempre aparece.
        if (Boolean.TRUE.equals(call.getBoolean("escolher", false))) pedido.setPrompt(AuthorizationRequest.Prompt.SELECT_ACCOUNT);
        else if (email != null && !email.isEmpty()) pedido.setAccount(new Account(email, "com.google"));
        boolean podeAbrir = Boolean.TRUE.equals(call.getBoolean("janela", false));

        cliente()
            .authorize(pedido.build())
            .addOnSuccessListener((r) -> {
                if (!r.hasResolution()) entregar(call, r);
                else if (podeAbrir) abrir(call, r.getPendingIntent());
                else call.reject("O Google precisa mostrar a janela dele", "JANELA");
            })
            .addOnFailureListener((e) -> recusar(call, e));
    }

    /** O acesso foi recusado pelo Drive (venceu): o Android precisa esquecer o antigo para dar um novo. */
    @PluginMethod
    public void esquecer(PluginCall call) {
        String token = call.getString("token", "");
        if (token == null || token.isEmpty()) {
            call.resolve();
            return;
        }
        cliente()
            .clearToken(ClearTokenRequest.builder().setToken(token).build())
            .addOnCompleteListener((t) -> call.resolve());
    }

    private void abrir(PluginCall call, PendingIntent intent) {
        if (esperando != null) {
            call.reject("A janela do Google já está aberta", "OCUPADO");
            return;
        }
        if (intent == null) {
            call.reject("O Google não devolveu a janela", "ERRO");
            return;
        }
        esperando = call;
        janela.launch(new IntentSenderRequest.Builder(intent.getIntentSender()).build());
    }

    private void voltouDaJanela(ActivityResult volta) {
        PluginCall call = esperando;
        esperando = null;
        if (call == null) return;
        Intent dados = volta.getData();
        if (dados == null) {
            call.reject("A janela do Google foi fechada", "CANCELADO");
            return;
        }
        try {
            entregar(call, cliente().getAuthorizationResultFromIntent(dados));
        } catch (ApiException e) {
            recusar(call, e);
        }
    }

    private void entregar(PluginCall call, AuthorizationResult r) {
        String token = r.getAccessToken();
        if (token == null || token.isEmpty()) {
            call.reject("O Google não devolveu o acesso", "ERRO");
            return;
        }
        JSArray permitidas = new JSArray();
        for (String s : r.getGrantedScopes()) permitidas.put(s);
        JSObject resposta = new JSObject();
        resposta.put("token", token);
        resposta.put("scopes", permitidas);
        call.resolve(resposta);
    }

    private void recusar(PluginCall call, Exception e) {
        int codigo = e instanceof ApiException ? ((ApiException) e).getStatusCode() : 0;
        String tipo = switch (codigo) {
            case CommonStatusCodes.CANCELED, LOGIN_CANCELADO -> "CANCELADO";
            case CommonStatusCodes.NETWORK_ERROR, CommonStatusCodes.TIMEOUT -> "SEM_INTERNET";
            case CommonStatusCodes.DEVELOPER_ERROR -> "RECUSADO";
            case CommonStatusCodes.RESOLUTION_REQUIRED, CommonStatusCodes.SIGN_IN_REQUIRED -> "JANELA";
            default -> "ERRO";
        };
        JSObject dados = new JSObject();
        dados.put("codigo", codigo);
        call.reject(e.getMessage() == null ? "Erro sem descrição" : e.getMessage(), tipo, e, dados);
    }
}
