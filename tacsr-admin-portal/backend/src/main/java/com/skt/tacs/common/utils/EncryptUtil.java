package com.skt.tacs.common.utils;

import java.io.UnsupportedEncodingException;
import java.security.Key;
import java.security.MessageDigest;

import javax.crypto.spec.SecretKeySpec;

public class EncryptUtil {
    private final String iv;

    private final Key keySpec;

    /**
     * 생성자
     * 
     * @param key
     * @throws UnsupportedEncodingException
     */
    public EncryptUtil(final String key) throws UnsupportedEncodingException {
        this.iv = key.substring(0, 16);

        byte[] keyBytes = new byte[16];
        byte[] bt = key.getBytes("UTF-8");
        int len = bt.length;
        if (len > keyBytes.length) {
            len = keyBytes.length;
        }
        System.arraycopy(bt, 0, keyBytes, 0, len);
        SecretKeySpec keySpec = new SecretKeySpec(keyBytes, "AES");

        this.keySpec = keySpec;
    }

    public static String getEncryptSha256(String contents) throws Exception {
        return getEncryptSha256(contents, null);
    }

    public static String getEncryptSha256(String contents, String salt) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        if (salt != null) {
            digest.update(salt.getBytes("UTF-8"));
        }
        byte[] byteData = digest.digest(contents.getBytes("UTF-8"));
        StringBuffer sb = new StringBuffer();
        for (byte data : byteData) {
            sb.append(Integer.toString((data & 0xff) + 0x100, 16).substring(1));
        }

        return sb.toString();
    }
}
