import java.io.*; import java.util.*; import java.lang.reflect.*;
public class Main {
public void moveZeroes(int[] nums) {
    int writePos = 0;
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] != 0) {
            nums[writePos] = nums[i];
            writePos++;
        }
    }
    
    for (int i = writePos; i < nums.length; i++) {
        nums[i] = 0;
    }
}

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String input = br.readLine();
        if(input == null || input.trim().isEmpty()) { System.out.print("0"); return; }
        Main main = new Main();
        Object result = 0;
        try {
            Method[] methods = main.getClass().getDeclaredMethods();
            Method targetMethod = null;
            for(Method m : methods) {
                if(m.getName().equals("moveZeroes")) {
                    targetMethod = m;
                    break;
                }
            }
            if(targetMethod != null) {
                Class<?>[] paramTypes = targetMethod.getParameterTypes();
                if(paramTypes.length == 1 && paramTypes[0] == int[].class) {
                    String arrayStr = input.substring(1, input.length() - 1);
                    String[] parts = arrayStr.split(",");
                    int[] intArray = new int[parts.length];
                    for(int i = 0; i < parts.length; i++) {
                        intArray[i] = Integer.parseInt(parts[i].trim());
                    }
                    if(targetMethod.getReturnType() == void.class) {
                        targetMethod.invoke(main, intArray);
                        result = java.util.Arrays.toString(intArray);
                    } else {
                        result = targetMethod.invoke(main, intArray);
                    }
                } else if(paramTypes.length == 1 && paramTypes[0] == int.class) {
                    int intVal = Integer.parseInt(input.trim());
                    result = targetMethod.invoke(main, intVal);
                } else if(paramTypes.length == 1 && paramTypes[0] == String.class) {
                    String strVal = input.replaceAll("^\"|\"\$", "");
                    result = targetMethod.invoke(main, strVal);
                }
            }
        } catch(Exception e) {
            result = 0;
        }
        System.out.print(result);
    }
}