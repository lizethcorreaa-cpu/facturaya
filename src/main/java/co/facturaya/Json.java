package co.facturaya;

import java.util.*;

/** Lector y escritor de JSON minimo (objetos planos con valores de texto). */
final class Json {
    private Json() {}

    static String texto(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (char ch : s.toCharArray()) {
            switch (ch) {
                case '"': sb.append("\\\""); break;
                case '\\': sb.append("\\\\"); break;
                case '\n': sb.append("\\n"); break;
                case '\r': sb.append("\\r"); break;
                case '\t': sb.append("\\t"); break;
                default:
                    if (ch < 0x20) sb.append(String.format("\\u%04x", (int) ch)); else sb.append(ch);
            }
        }
        return sb.append('"').toString();
    }

    static String objeto(Map<String, Object> m) {
        StringBuilder sb = new StringBuilder("{");
        boolean primero = true;
        for (Map.Entry<String, Object> e : m.entrySet()) {
            if (!primero) sb.append(',');
            primero = false;
            sb.append(texto(e.getKey())).append(':');
            Object v = e.getValue();
            sb.append(v instanceof Number ? v.toString() : texto(String.valueOf(v)));
        }
        return sb.append('}').toString();
    }

    static String lista(List<String> l) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < l.size(); i++) { if (i > 0) sb.append(','); sb.append(texto(l.get(i))); }
        return sb.append(']').toString();
    }

    /** Lee un objeto JSON plano. Si el texto no es valido devuelve un mapa vacio. */
    static Map<String, String> leer(String s) {
        Map<String, String> r = new HashMap<>();
        int[] p = {0};
        try {
            salto(s, p);
            if (s.charAt(p[0]) != '{') return r;
            p[0]++;
            while (true) {
                salto(s, p);
                if (s.charAt(p[0]) == '}') break;
                String k = cadena(s, p);
                salto(s, p);
                if (s.charAt(p[0]++) != ':') return new HashMap<>();
                salto(s, p);
                String val;
                if (s.charAt(p[0]) == '"') val = cadena(s, p);
                else { int i = p[0]; while (",} \r\n\t".indexOf(s.charAt(p[0])) < 0) p[0]++; val = s.substring(i, p[0]); if (val.equals("null")) val = ""; }
                r.put(k, val);
                salto(s, p);
                if (s.charAt(p[0]) == ',') p[0]++;
            }
        } catch (RuntimeException e) {
            return new HashMap<>();
        }
        return r;
    }

    /**
     * Parte un arreglo JSON en los objetos que contiene y devuelve cada uno como texto.
     * No cuenta las llaves que estan dentro de una cadena.
     */
    static List<String> separarObjetos(String s) {
        List<String> partes = new ArrayList<>();
        if (s == null) return partes;
        int nivel = 0, inicio = -1;
        boolean enCadena = false, escapado = false;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (enCadena) {
                if (escapado) escapado = false;
                else if (c == '\\') escapado = true;
                else if (c == '"') enCadena = false;
                continue;
            }
            if (c == '"') { enCadena = true; continue; }
            if (c == '{') { if (nivel == 0) inicio = i; nivel++; }
            else if (c == '}') {
                nivel--;
                if (nivel == 0 && inicio >= 0) { partes.add(s.substring(inicio, i + 1)); inicio = -1; }
            }
        }
        return partes;
    }

    private static void salto(String s, int[] p) {
        while (p[0] < s.length() && Character.isWhitespace(s.charAt(p[0]))) p[0]++;
    }

    private static String cadena(String s, int[] p) {
        if (s.charAt(p[0]) != '"') throw new IllegalArgumentException();
        p[0]++;
        StringBuilder sb = new StringBuilder();
        while (s.charAt(p[0]) != '"') {
            char c = s.charAt(p[0]++);
            if (c == '\\') {
                char n = s.charAt(p[0]++);
                switch (n) {
                    case 'n': sb.append('\n'); break;
                    case 't': sb.append('\t'); break;
                    case 'r': sb.append('\r'); break;
                    case 'u': sb.append((char) Integer.parseInt(s.substring(p[0], p[0] + 4), 16)); p[0] += 4; break;
                    default: sb.append(n);
                }
            } else sb.append(c);
        }
        p[0]++;
        return sb.toString();
    }
}
