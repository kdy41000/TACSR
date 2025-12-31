package com.skt.tacs.common.utils;

import java.io.File;
import java.lang.reflect.Array;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.text.DecimalFormat;
import java.util.Collection;
import java.util.Date;
import java.util.Enumeration;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.StringTokenizer;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.apache.commons.lang3.text.WordUtils;

public class StringUtils extends org.apache.commons.lang3.StringUtils {
    /**
     * 실제 바이트 수를 얻는다.
     *
     * @param input the input
     *
     * @return int
     */
    public static int getLength(final String input) {
        byte[] bytes = input.getBytes();
        return bytes.length;
    }

    /**
     * <pre>
     *  Array 또는 List 등의 객체를 Delimiter로 구분된 문자로 반환한다.
     * </pre>
     *
     * @param obj
     * @param delimiter
     * @return
     */
    public static String listToString(final Object obj, final String delimiter) {
        if (obj == null) {
            return "";
        }
        // -----------------------------------------------------
        // obj의 클래스에 따라 객체를 문자열로 만들어 리턴한다.
        // -----------------------------------------------------
        if (obj.getClass().isArray()) {
            StringBuffer buffer = new StringBuffer(512);
            int length = Array.getLength(obj);
            for (int i = 0; i < length; i++) {
                if (i != 0) {
                    buffer.append(delimiter);
                }
                buffer.append(Array.get(obj, i));
            }
            return buffer.toString();
        } else if (obj instanceof Collection) {
            return listToString(((Collection<?>) obj).iterator(), delimiter);
        } else if (obj instanceof Enumeration) {
            StringBuffer buffer = new StringBuffer(512);
            boolean started = false;
            Enumeration<?> it = (Enumeration<?>) obj;
            while (it.hasMoreElements()) {
                if (started) {
                    buffer.append(delimiter);
                } else {
                    started = true;
                }
                buffer.append(it.nextElement());
            }
            return buffer.toString();
        } else if (obj instanceof Iterator) {
            StringBuffer buffer = new StringBuffer(512);
            boolean started = false;
            Iterator<?> it = (Iterator<?>) obj;
            while (it.hasNext()) {
                if (started) {
                    buffer.append(delimiter);
                } else {
                    started = true;
                }
                buffer.append(it.next());
            }
            return buffer.toString();
        } else if (obj instanceof Map) {
            // -----------------------------------------------------
            // Map 의 경우 여러 객체들이 들어올 수 있으므로 다시 자신을 호출하여 처리한다.
            // -----------------------------------------------------
            return listToString(((Map<?, ?>) obj).values(), delimiter);
        } else {
            return obj.toString();
        }
    }

    /**
     * <pre>
     * Format number.
     * </pre>
     *
     * @param number the number
     *
     * @return the string
     */
    public static String formatNumber(final String number) {
        if (number == null) {
            return null;
        }
        if (number.length() <= 3) {
            return number;
        }
        char[] chars = number.toCharArray();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < chars.length; i++) {
            sb.append(chars[i]);
            if ((chars.length - (i + 1)) % 3 == 0 && (i + 1) != chars.length) {
                sb.append(",");
            }
        }
        return sb.toString();
    }

    /**
     * <pre>
     * Absolute Path에서 FileName 만 잘라서 반환한다. <br>
     * Windows 와 Unix 계열에서의 디렉토리 구분자가 다르므로, 동일한 데이터에 대해 다른 결과를 반환하므로, 개발/운용시 주의
     * 하기바람. <br>
     * 구분자는 System.getProperty("file.separator") 연산의 결과를 사용한다.
     * </pre>
     *
     * @param fullFileName
     * @return
     */
    public static String getFileName(final String fullFileName) {
        try {
            return fullFileName.substring(fullFileName.lastIndexOf(System.getProperty("file.separator")) + 1);
        } catch (IndexOutOfBoundsException ex) {
            return null;
        }
    }

    /**
     * <pre>
     * To number.
     * </pre>
     *
     * @param str the str
     *
     * @return the string
     */
    public static String toNumber(final String str) {
        StringBuffer toNum = new StringBuffer();
        Pattern pattern = Pattern.compile("[0-9]");
        Matcher matcher = pattern.matcher(str);
        while (matcher.find()) {
            toNum.append(matcher.group());
        }
        return toNum.toString();
    }

    /**
     * <pre>
     * 문자열의 제일 처음글자를 대문자화 한다.<br>
     * </pre>
     *
     * @param s 원본 문자였
     *
     * @return 대문자화 된 문자열
     *
     *         <code>
     * String source = "abcdefg";<br>
     * String result = TextUtil.capitalize(source);<br>
     * </code> <code>result</code>는 <code>"Abcdefg"</code> 을 가지게 된다.
     */
    public static String capitalize(final String str) {
        return str != null && "".equals(str) ? str.substring(0, 1).toUpperCase() + str.substring(1).toLowerCase() : str;
    }

    /**
     * <pre>
     * 원본 문자열에서 target 문자열을 찾아 해당 boolean으로 치환한다.<br>
     * </pre>
     *
     * @param s    원본 문자열
     * @param s1   치환될 문자열
     * @param flag 치환되어 들어갈 boolean
     *
     * @return 치환된 문자열
     *
     *         <code>
     * String source = "Onwer is [B] statues.";<br>
     * String result = TextUtil.replace(source, "[B]",true);<br>
     * </code> <code>result</code>는 <code>"Onwer is true statues."</code> 을
     *         가지게 된다.
     */
    public static String replace(final String str, final String s1, final boolean flag) {
        return replace(str, s1, String.valueOf(flag));
    }

    /**
     * <pre>
     * 원본 문자열에서 target 문자열을 찾아 해당 숫자로 치환한다.<br>
     * </pre>
     *
     * @param s  원본 문자열
     * @param s1 치환될 문자열
     * @param i  치환되어 들어갈 숫자
     *
     * @return 치환된 문자열
     *
     *         <code>
     * String source = "Onwer is [I] statues.";<br>
     * String result = TextUtil.replace(source, "[I]",15);<br>
     * </code> <code>result</code>는 <code>"Onwer is 15 statues."</code> 을
     *         가지게 된다.
     */
    public static String replace(final String str, final String s1, final int idx) {
        return replace(str, s1, String.valueOf(idx));
    }

    /**
     * <pre>
     * 원본 문자열에서 target 문자열을 찾아 치환한다.<br>
     * </pre>
     *
     * @param s  원본 문자열
     * @param s1 치환될 문자열
     * @param s2 치환되어 들어갈 문자열
     *
     * @return 치환된 문자열
     *
     *         <code>
     * String source = "Onwer is [I] statues.";<br>
     * String result = TextUtil.replace(source, "[I]","fool");<br>
     * </code> <code>result</code>는 <code>"Onwer is fool statues."</code> 을
     *         가지게 된다.
     */
    public static String replace(final String str, final String s1, final String s2) {
        StringBuffer stringbuffer = new StringBuffer(str.length());
        int idx = 0;
        for (int i = str.indexOf(s1, idx); i != -1; i = str.indexOf(s1, idx)) {
            stringbuffer.append(str.substring(idx, i));
            stringbuffer.append(s2);
            idx = i + s1.length();
        }

        if (idx < str.length()) {
            stringbuffer.append(str.substring(idx));
        }
        return stringbuffer.toString();
    }

    /**
     * <pre>
     * 배열을 받아 연결될 문자열로 연결한다. 이때 각 엘레멘트 사이에 구분문자열을 추가한다.<br>
     * </pre>
     *
     * @param aobj 문자열로 만들 배열
     * @param s    각 엘레멘트의 구분 문자열
     *
     * @return 연결된 문자열
     *
     *         <code>
     * String[] source = new String[] {"AAA","BBB","CCC"};<br>
     * String result = TextUtil.join(source,"+");<br>
     * </code> <code>result</code>는 <code>"AAABBBCCC"</code>를 가지게 된다.
     */
    public static String join(final Object[] aobj, final String str) {
        StringBuffer stringbuffer = new StringBuffer();
        int len = aobj.length;
        if (len > 0) {
            stringbuffer.append(aobj[0].toString());
        }
        for (int j = 1; j < len; j++) {
            stringbuffer.append(str);
            stringbuffer.append(aobj[j].toString());
        }
        return stringbuffer.toString();
    }

    /**
     * <pre>
     * 문자열을 지정된 Token Seperator로 Tokenize한다.(문자열 배열을 리턴)<br>
     * </pre>
     *
     * @param s  원본 문지열
     * @param s1 Token Seperators
     *
     * @return 토큰들의 배열
     *
     *         <code>
     * String source = "Text token\tis A Good\nAnd bad.";<br>
     * String[] result = TextUtil.split(source, " \t\n");<br>
     * </code> <code>result</code>는
     *         <code>"Text","token","is","A","Good","And","bad."</code> 를 가지게 된다.
     */
    public static String[] split(final String str, final String s1) {
        StringTokenizer stringtokenizer = new StringTokenizer(str, s1);
        int idx = stringtokenizer.countTokens();
        String[] as = new String[idx];
        for (int j = 0; j < idx; j++) {
            as[j] = stringtokenizer.nextToken();
        }

        return as;
    }

    /**
     * int를 String으로 형변환한다.
     *
     * @param i 숫자
     * @return 숫자형 문자열
     */
    public static final String toString(final int num) {
        return String.valueOf(num);
        // return (new Integer(i)).toString();
    }

    /**
     *
     * <pre>
     * 입력받은 underscore(_) 로 연결된 단어를 camelcase로 변환한다.
     * 첫글자는 소문자로 시작한다.
     * ex) LORD_OF_THE_RINGS ==> lordOfTheRings
     * </pre>
     *
     * @param text
     * @return
     */
    public static String toCamelCase(final String text) {
        if (isEmpty(text)) {
            return "";
        }

        return toCamelCase(text, true);
    }

    /**
     *
     * <pre>
     * 입력받은 underscore(_) 로 연결된 단어를 camelcase로 변환한다.
     * 첫글자는 소문자로 시작한다.
     * ex) LORD_OF_THE_RINGS ==> lordOfTheRings
     * </pre>
     *
     * @param text
     * @param startCharLowerCase 첫글자가 소문자로 시작하는지 여부. false 인 경우 대문자로 시작
     * @return
     */

    public static String toCamelCase(final String text, final boolean startCharLowerCase) {
        if (text == null) {
            return null;
        }
        if (text.length() == 1) {
            return text;
        }
        String result = WordUtils.capitalizeFully(text, new char[] { '_' }).replaceAll("_", "");
        if (startCharLowerCase) {
            result = result.substring(0, 1).toLowerCase() + result.substring(1);
        }
        return result;
    }

    /**
     *
     * <pre>
     * 넘겨받은 Date의 yyyy + File.separator + yyyyMMDD + File.separator 의 형식으로 반환한다.
     * </pre>
     *
     * @param currentDate
     * @return
     */
    public static String dailyPath(final Date currentDate) {
        return DateUtils.convertDateFormat(currentDate, "yyyy") + File.separator
                + DateUtils.convertDateFormat(currentDate, "yyyyMMdd") + File.separator;
    }

    /**
     * <pre>
     * 넘겨받은 문자열을 모두 합쳐서 반환한다.
     * </pre>
     *
     * @param strings
     * @return
     */
    public static String merge(final String... strings) {
        StringBuilder merge = new StringBuilder();
        for (String str : strings) {
            merge.append(str);
        }
        return merge.toString();
    }

    /**
     *
     * <pre>
     * 문자열이 틀린지 여부
     * </pre>
     *
     * @param cs1
     * @param cs2
     * @return
     */
    public static boolean notEquals(final String cs1, final String cs2) {
        return cs1 == null ? cs2 == null : !cs1.equals(cs2);
    }

    /**
     *
     * <pre>
     * 숫자체크
     * </pre>
     *
     * @param str
     * @return
     */
    public static boolean isNumeric(final String str) {
        return str.matches("-?\\d+(\\.\\d+)?"); // match a number with optional '-' and decimal.
    }

    /**
     * <pre>
     * 널값일 경우 대체 객체를 반환한다.
     * </pre>
     *
     * @param source
     * @param alernative
     * @return
     */
    public static Object nvl(final Object source, final Object alernative) {
        if (source == null) {
            return alernative;
        }
        return source;
    }

    public static String nvl(final Object obj) {
        if (obj != null) {
            return obj.toString();
        }
        return "";
    }

    public static String nvl(final Object obj, final String defaultStr) {
        if (obj != null) {
            return obj.toString();
        }
        return defaultStr;
    }

    public static int nvlInt(final Object obj) {
        if (!"".equals(nvl(obj))) {
            return Integer.parseInt(obj.toString());
        }
        return 0;
    }

    public static int nvlInt(final Object obj, final int defaultInt) {
        if (!"".equals(nvl(obj))) {
            return Integer.parseInt(obj.toString());
        }
        return defaultInt;
    }

    public static long nvlLong(final Object obj) {
        if (!"".equals(nvl(obj))) {
            return Long.parseLong(obj.toString());
        }
        return 0;
    }

    public static long nvlLong(final Object obj, final long detaultLong) {
        if (!"".equals(nvl(obj))) {
            return Long.parseLong(obj.toString());
        }
        return detaultLong;
    }

    public static double nvlDouble(final Object obj) {
        if (!"".equals(nvl(obj))) {
            return Double.parseDouble(obj.toString());
        }
        return 0;
    }

    public static double nvlDouble(final Object obj, final double detaultLong) {
        if (!"".equals(nvl(obj))) {
            return Double.parseDouble(obj.toString());
        }
        return detaultLong;
    }

    public static String defaultComma(final Object obj) {
        DecimalFormat df = new DecimalFormat("#,##0");
        return df.format(nvl(obj.toString()));
    }

    public static boolean isNull(final Object obj) {
        if (!"".equals(nvl(obj))) {
            return false;
        }
        return true;
    }

    public static List<String> splitAsList(final Object obj) {
        if (isEmpty(nvl(obj))) {
            return null;
        }
        return Pattern.compile(",").splitAsStream(StringUtils.nvl(obj)).map(m -> m.trim()).collect(Collectors.toList());
    }

    // 랜덤 문자열을 생성하는 메서드
    public static String generateRandomString(int length) {
        final String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder(length);

        for (int i = 0; i < length; i++) {
            sb.append(characters.charAt(random.nextInt(characters.length())));
        }
        return sb.toString();
    }

    public static String sha512(String input) {
        return sha512(input, null);
    }

    public static String sha512(String input, String salt) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-512");
            if (salt != null) {
                md.update(salt.getBytes("UTF-8"));
            }
            byte[] bytes = md.digest(input.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();

            for (byte b : bytes) {
                sb.append(String.format("%02x", b)); // 16진수 변환
            }

            return sb.toString();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    // api key 생성
    public static String makeApiKey() {
        // 1. 64 자리 랜덤 문자열 생성
        String randomString = generateRandomString(64);
        // 2. SHA-512 해시 수행
        String hash = sha512(randomString);
        return hash;
    }
}
