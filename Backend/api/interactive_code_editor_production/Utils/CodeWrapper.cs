using System;
using System.Text;
using System.Text.RegularExpressions;

namespace InteractiveCodeEditor.Api.Utils
{
    public static class CodeWrapper
    {
        public static string Wrap(string language, string source)
        {
            if (string.IsNullOrWhiteSpace(language) || string.IsNullOrWhiteSpace(source))
                return source;

            return language.Trim().ToLower() switch
            {
                "python" => WrapPython(source),
                "java" => WrapJava(source),
                "csharp" or "c#" => WrapCSharp(source),
                "javascript" => WrapJavaScript(source),
                _ => source
            };
        }

        private static string WrapPython(string source)
        {
            source = source.Replace("&lt;", "<").Replace("&gt;", ">").Replace("&amp;", "&").Replace("&quot;", "\"");
            
            if (source.Contains("sys.stdin") || source.Contains("input(") || source.Contains("if __name__"))
                return source;

            if (!source.EndsWith("\n"))
                source += "\n";

            var funcName = ExtractFunctionName(source, @"def\s+([a-zA-Z_][\w]*)\s*\(");

            var builder = new StringBuilder();
            builder.AppendLine("import sys, json, inspect");
            builder.Append(source);
            builder.AppendLine();
            builder.AppendLine("raw = sys.stdin.read().strip()");
            builder.AppendLine("if raw:");
            builder.AppendLine("    raw = raw.replace('&quot;', '\"').replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')");
            builder.AppendLine("    try:");
            builder.AppendLine("        data = json.loads(raw)");
            builder.AppendLine("    except:");
            builder.AppendLine("        try:");
            builder.AppendLine("            data = int(raw)");
            builder.AppendLine("        except:");
            builder.AppendLine("            try:");
            builder.AppendLine("                data = float(raw)");
            builder.AppendLine("            except:");
            builder.AppendLine("                data = raw.strip('\"')");
            builder.AppendLine($"    sig = inspect.signature({funcName})");
            builder.AppendLine("    param_count = len(sig.parameters)");
            builder.AppendLine("    if param_count == 1:");
            builder.AppendLine($"        result = {funcName}(data)");
            builder.AppendLine("    elif param_count == 2 and isinstance(data, dict):");
            builder.AppendLine($"        result = {funcName}(**data)");
            builder.AppendLine("    elif param_count == 2 and isinstance(data, list) and len(data) == 2:");
            builder.AppendLine($"        result = {funcName}(data[0], data[1])");
            builder.AppendLine("    elif isinstance(data, list):");
            builder.AppendLine($"        result = {funcName}(*data)");
            builder.AppendLine("    else:");
            builder.AppendLine($"        result = {funcName}(data)");
            builder.AppendLine("    print(json.dumps(result), end='')");

            return builder.ToString();
        }

        private static string WrapJava(string source)
        {
            source = source.Replace("&lt;", "<").Replace("&gt;", ">").Replace("&amp;", "&").Replace("&quot;", "\"");
            var funcName = ExtractFunctionName(source, @"public\s+\w+(?:\[\])?\s+([a-zA-Z_][\w]*)\s*\(");

            var builder = new StringBuilder();
            builder.AppendLine("import java.io.*; import java.util.*; import java.lang.reflect.*;");
            builder.AppendLine("public class Main {");
            builder.AppendLine(source);
            builder.AppendLine("    public static void main(String[] args) throws Exception {");
            builder.AppendLine("        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));");
            builder.AppendLine("        String input = br.readLine();");
            builder.AppendLine("        if(input == null || input.trim().isEmpty()) { System.out.print(\"null\"); return; }");
            builder.AppendLine("        Main main = new Main();");
            builder.AppendLine("        try {");
            builder.AppendLine("            Method[] methods = main.getClass().getDeclaredMethods();");
            builder.AppendLine("            for(Method m : methods) {");
            builder.AppendLine($"                if(m.getName().equals(\"{funcName}\")) {{");
            builder.AppendLine("                    Class<?>[] paramTypes = m.getParameterTypes();");
            builder.AppendLine("                    Object result = invokeMethod(m, main, input, paramTypes);");
            builder.AppendLine("                    printResult(result);");
            builder.AppendLine("                    return;");
            builder.AppendLine("                }");
            builder.AppendLine("            }");
            builder.AppendLine("        } catch(Exception e) { System.out.print(\"null\"); }");
            builder.AppendLine("    }");
            builder.AppendLine("    static Object invokeMethod(Method m, Main main, String input, Class<?>[] paramTypes) throws Exception {");
            builder.AppendLine("        if(paramTypes.length == 0) return m.invoke(main);");
            builder.AppendLine("        Object[] args = parseInput(input, paramTypes);");
            builder.AppendLine("        return m.invoke(main, args);");
            builder.AppendLine("    }");
            builder.AppendLine("    static Object[] parseInput(String input, Class<?>[] paramTypes) throws Exception {");
            builder.AppendLine("        Object[] args = new Object[paramTypes.length];");
            builder.AppendLine("        try {");
            builder.AppendLine("            if(input.startsWith(\"{\")) {");
            builder.AppendLine("                Map<String,Object> map = parseJson(input);");
            builder.AppendLine("                int idx = 0;");
            builder.AppendLine("                for(String key : map.keySet()) {");
            builder.AppendLine("                    if(idx >= paramTypes.length) break;");
            builder.AppendLine("                    args[idx++] = convertValue(map.get(key), paramTypes[idx-1]);");
            builder.AppendLine("                }");
            builder.AppendLine("            } else if(input.startsWith(\"[\")) {");
            builder.AppendLine("                List<Object> list = parseJsonArray(input);");
            builder.AppendLine("                for(int i = 0; i < Math.min(list.size(), paramTypes.length); i++) {");
            builder.AppendLine("                    args[i] = convertValue(list.get(i), paramTypes[i]);");
            builder.AppendLine("                }");
            builder.AppendLine("            } else {");
            builder.AppendLine("                args[0] = convertValue(input.trim(), paramTypes[0]);");
            builder.AppendLine("            }");
            builder.AppendLine("        } catch(Exception e) {}");
            builder.AppendLine("        return args;");
            builder.AppendLine("    }");
            builder.AppendLine("    static Object convertValue(Object val, Class<?> type) throws Exception {");
            builder.AppendLine("        if(val == null) return null;");
            builder.AppendLine("        String str = val.toString().trim();");
            builder.AppendLine("        if(type == int.class) return Integer.parseInt(str);");
            builder.AppendLine("        if(type == double.class) return Double.parseDouble(str);");
            builder.AppendLine("        if(type == boolean.class) return Boolean.parseBoolean(str);");
            builder.AppendLine("        if(type == String.class) return str.replaceAll(\"\\\"\", \"\");");
            builder.AppendLine("        if(type == int[].class) return parseIntArray(str);");
            builder.AppendLine("        return val;");
            builder.AppendLine("    }");
            builder.AppendLine("    static int[] parseIntArray(String str) throws Exception {");
            builder.AppendLine("        str = str.replaceAll(\"[\\\\[\\\\]]\", \"\").trim();");
            builder.AppendLine("        if(str.isEmpty()) return new int[0];");
            builder.AppendLine("        String[] parts = str.split(\",\");");
            builder.AppendLine("        List<Integer> list = new ArrayList<>();");
            builder.AppendLine("        for(String p : parts) {");
            builder.AppendLine("            String t = p.trim();");
            builder.AppendLine("            if(!t.equals(\"null\") && !t.isEmpty()) {");
            builder.AppendLine("                try { list.add(Integer.parseInt(t)); } catch(Exception e) {}");
            builder.AppendLine("            }");
            builder.AppendLine("        }");
            builder.AppendLine("        int[] arr = new int[list.size()];");
            builder.AppendLine("        for(int i = 0; i < list.size(); i++) arr[i] = list.get(i);");
            builder.AppendLine("        return arr;");
            builder.AppendLine("    }");
            builder.AppendLine("    static Map<String,Object> parseJson(String json) throws Exception {");
            builder.AppendLine("        Map<String,Object> map = new HashMap<>();");
            builder.AppendLine("        json = json.substring(1, json.length()-1);");
            builder.AppendLine("        for(String pair : json.split(\",(?=(?:[^\\\"]*\\\"[^\\\"]*\\\")*[^\\\"]*$)\")) {");
            builder.AppendLine("            String[] kv = pair.split(\":\", 2);");
            builder.AppendLine("            if(kv.length == 2) {");
            builder.AppendLine("                String key = kv[0].trim().replaceAll(\"\\\"\", \"\");");
            builder.AppendLine("                String val = kv[1].trim();");
            builder.AppendLine("                map.put(key, val);");
            builder.AppendLine("            }");
            builder.AppendLine("        }");
            builder.AppendLine("        return map;");
            builder.AppendLine("    }");
            builder.AppendLine("    static List<Object> parseJsonArray(String json) throws Exception {");
            builder.AppendLine("        List<Object> list = new ArrayList<>();");
            builder.AppendLine("        json = json.substring(1, json.length()-1).trim();");
            builder.AppendLine("        if(json.isEmpty()) return list;");
            builder.AppendLine("        for(String item : json.split(\",(?=(?:[^\\\"]*\\\"[^\\\"]*\\\")*[^\\\"]*$)\")) {");
            builder.AppendLine("            list.add(item.trim());");
            builder.AppendLine("        }");
            builder.AppendLine("        return list;");
            builder.AppendLine("    }");
            builder.AppendLine("    static void printResult(Object result) {");
            builder.AppendLine("        if(result == null) { System.out.print(\"null\"); return; }");
            builder.AppendLine("        if(result instanceof int[]) {");
            builder.AppendLine("            int[] arr = (int[])result;");
            builder.AppendLine("            System.out.print(\"[\" + String.join(\",\", java.util.Arrays.stream(arr).mapToObj(String::valueOf).toArray(String[]::new)) + \"]\");");
            builder.AppendLine("        } else if(result instanceof boolean) {");
            builder.AppendLine("            System.out.print((boolean)result ? \"true\" : \"false\");");
            builder.AppendLine("        } else if(result instanceof String) {");
            builder.AppendLine("            System.out.print(\"\\\"\" + result + \"\\\"\");");
            builder.AppendLine("        } else {");
            builder.AppendLine("            System.out.print(result);");
            builder.AppendLine("        }");
            builder.AppendLine("    }");
            builder.AppendLine("}");

            return builder.ToString();
        }

        private static string WrapCSharp(string source)
        {
            source = source.Replace("&lt;", "<").Replace("&gt;", ">").Replace("&amp;", "&").Replace("&quot;", "\"");
            var funcName = ExtractFunctionName(source, @"public\s+\w+(?:\[\])?\s+([a-zA-Z_][\w]*)\s*\(");
            
            var builder = new StringBuilder();
            builder.AppendLine("using System; using System.Collections.Generic; using System.Linq; using System.Reflection;");
            builder.AppendLine("public class Program {");
            builder.AppendLine(source);
            builder.AppendLine("    public static void Main() {");
            builder.AppendLine("        var input = Console.In.ReadToEnd().Trim();");
            builder.AppendLine("        if(string.IsNullOrEmpty(input)) { Console.Write(\"null\"); return; }");
            builder.AppendLine("        var program = new Program();");
            builder.AppendLine("        try {");
            builder.AppendLine("            var methods = typeof(Program).GetMethods(BindingFlags.Public | BindingFlags.Instance);");
            builder.AppendLine($"            var method = methods.FirstOrDefault(m => m.Name == \"{funcName}\");");
            builder.AppendLine("            if(method != null) {");
            builder.AppendLine("                var paramTypes = method.GetParameters().Select(p => p.ParameterType).ToArray();");
            builder.AppendLine("                var args = ParseInput(input, paramTypes);");
            builder.AppendLine("                var result = method.Invoke(program, args);");
            builder.AppendLine("                PrintResult(result);");
            builder.AppendLine("            }");
            builder.AppendLine("        } catch { Console.Write(\"null\"); }");
            builder.AppendLine("    }");
            builder.AppendLine("    static object[] ParseInput(string input, Type[] paramTypes) {");
            builder.AppendLine("        var args = new object[paramTypes.Length];");
            builder.AppendLine("        try {");
            builder.AppendLine("            if(input.StartsWith(\"{\")) {");
            builder.AppendLine("                var pairs = input.Substring(1, input.Length-2).Split(',');");
            builder.AppendLine("                int idx = 0;");
            builder.AppendLine("                foreach(var pair in pairs) {");
            builder.AppendLine("                    if(idx >= paramTypes.Length) break;");
            builder.AppendLine("                    var kv = pair.Split(':');");
            builder.AppendLine("                    if(kv.Length == 2) args[idx++] = ConvertValue(kv[1].Trim(), paramTypes[idx-1]);");
            builder.AppendLine("                }");
            builder.AppendLine("            } else if(input.StartsWith(\"[\")) {");
            builder.AppendLine("                var items = input.Substring(1, input.Length-2).Split(',');");
            builder.AppendLine("                for(int i = 0; i < Math.Min(items.Length, paramTypes.Length); i++) {");
            builder.AppendLine("                    args[i] = ConvertValue(items[i].Trim(), paramTypes[i]);");
            builder.AppendLine("                }");
            builder.AppendLine("            } else {");
            builder.AppendLine("                args[0] = ConvertValue(input, paramTypes[0]);");
            builder.AppendLine("            }");
            builder.AppendLine("        } catch { }");
            builder.AppendLine("        return args;");
            builder.AppendLine("    }");
            builder.AppendLine("    static object ConvertValue(string val, Type type) {");
            builder.AppendLine("        val = val.Trim().Trim('\"');");
            builder.AppendLine("        if(type == typeof(int)) return int.Parse(val);");
            builder.AppendLine("        if(type == typeof(double)) return double.Parse(val);");
            builder.AppendLine("        if(type == typeof(bool)) return bool.Parse(val);");
            builder.AppendLine("        if(type == typeof(string)) return val;");
            builder.AppendLine("        if(type == typeof(int[])) return ParseIntArray(val);");
            builder.AppendLine("        return val;");
            builder.AppendLine("    }");
            builder.AppendLine("    static int[] ParseIntArray(string str) {");
            builder.AppendLine("        str = str.Trim('[', ']');");
            builder.AppendLine("        if(string.IsNullOrEmpty(str)) return new int[0];");
            builder.AppendLine("        return str.Split(',').Where(s => !s.Trim().Equals(\"null\") && !string.IsNullOrEmpty(s.Trim())).Select(s => int.Parse(s.Trim())).ToArray();");
            builder.AppendLine("    }");
            builder.AppendLine("    static void PrintResult(object result) {");
            builder.AppendLine("        if(result == null) { Console.Write(\"null\"); return; }");
            builder.AppendLine("        if(result is int[] arr) {");
            builder.AppendLine("            Console.Write(\"[\" + string.Join(\",\", arr) + \"]\");");
            builder.AppendLine("        } else if(result is bool b) {");
            builder.AppendLine("            Console.Write(b ? \"true\" : \"false\");");
            builder.AppendLine("        } else if(result is string s) {");
            builder.AppendLine("            Console.Write(\"\\\"\" + s + \"\\\"\");");
            builder.AppendLine("        } else {");
            builder.AppendLine("            Console.Write(result);");
            builder.AppendLine("        }");
            builder.AppendLine("    }");
            builder.AppendLine("}");

            return builder.ToString();
        }

        private static string WrapJavaScript(string source)
        {
            source = source.Replace("&lt;", "<").Replace("&gt;", ">").Replace("&amp;", "&").Replace("&quot;", "\"");
            var funcName = ExtractFunctionName(source, @"function\s+([a-zA-Z_][\w]*)\s*\(");
            
            var builder = new StringBuilder();
            builder.AppendLine(source);
            builder.AppendLine("const input = require('fs').readFileSync(0, 'utf8').trim();");
            builder.AppendLine("if(!input) { console.log('null'); process.exit(0); }");
            builder.AppendLine("let decodedInput = input.replace(/&quot;/g, '\"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');");
            builder.AppendLine("try {");
            builder.AppendLine("    let data;");
            builder.AppendLine("    if(decodedInput.startsWith('{') || decodedInput.startsWith('[')) {");
            builder.AppendLine("        data = JSON.parse(decodedInput);");
            builder.AppendLine("    } else {");
            builder.AppendLine("        data = isNaN(decodedInput) ? decodedInput.replace(/^\"|\"$/g, '') : Number(decodedInput);");
            builder.AppendLine("    }");
            builder.AppendLine($"    const paramCount = {funcName}.length;");
            builder.AppendLine("    let result;");
            builder.AppendLine("    if(paramCount === 0) {");
            builder.AppendLine($"        result = {funcName}();");
            builder.AppendLine("    } else if(typeof data === 'object' && !Array.isArray(data)) {");
            builder.AppendLine($"        result = {funcName}(...Object.values(data));");
            builder.AppendLine("    } else if(Array.isArray(data)) {");
            builder.AppendLine($"        result = {funcName}(...data);");
            builder.AppendLine("    } else {");
            builder.AppendLine($"        result = {funcName}(data);");
            builder.AppendLine("    }");
            builder.AppendLine("    if(Array.isArray(result)) console.log(JSON.stringify(result));");
            builder.AppendLine("    else if(typeof result === 'string') console.log(JSON.stringify(result));");
            builder.AppendLine("    else console.log(result);");
            builder.AppendLine("} catch(e) { console.log('null'); }");

            return builder.ToString();
        }

        private static string ExtractFunctionName(string source, string pattern)
        {
            var regex = new Regex(pattern, RegexOptions.Compiled);
            var match = regex.Match(source);
            if (match.Success)
            {
                for (int i = 1; i < match.Groups.Count; i++)
                {
                    if (!string.IsNullOrEmpty(match.Groups[i].Value))
                        return match.Groups[i].Value;
                }
            }
            return "solution";
        }
    }
}
