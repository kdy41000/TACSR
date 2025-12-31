package com.skt.tacs.service;

import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.text.ParseException;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.apache.commons.lang3.StringUtils;
import org.apache.commons.lang3.time.DateUtils;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.common.utils.RestUtil;
import com.skt.tacs.mapper.LoginMapper;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.model.entity.UserInfo;
import com.skt.tacs.security.authentication.JwtUtil;

@Slf4j
@Service
@RequiredArgsConstructor
public class LoginService {
    private final LoginMapper loginMapper;
    private final JwtUtil jwtUtil;

    @Value("${login.check.day}")
    private String loginCheckDay;

    @Value("${tango.sso.url}")
    private String ssoUrl;

    @Value("${tango.sso.systemId}")
    private Integer tangoSsoSystemId;

    private String tangoSsoUrlLogin = "/tango-common-sso/sso/login";

    public ApiResponse<?> loginCheck(Map<String, Object> param) {
        var result = loginMapper.selectTokenInfoByUserId(param);
        if (result == null || result.size() == 0) {
            return ApiResponse.ok(true);
        } else {
            var refreshToken = (String) result.getFirst().get(JwtUtil.REFRESH_TOKEN);
            var validate = jwtUtil.validateToken(refreshToken, JwtUtil.REFRESH_TOKEN);
            if (validate) {
                return ApiResponse.ok(false);
            }

            return ApiResponse.ok(true);
        }
    }

    @Transactional
    public ApiResponse<?> loginProc(Map<String, Object> param, HttpServletResponse response) throws ParseException {
        var uid = (String) param.get("userId");
        var password = (String) param.get("userPw");
        var loginType = (String) param.get("loginType");

        var userPwd = encryptSha512(password + uid);
        var userPwdEx = encryptSha512(password);
        log.info("userPwd :" + userPwd);
        log.info("userPwdEx :" + userPwdEx);

        if (StringUtils.equals("T", loginType)) {
            var requestParam = new HashMap<String, Object>();
            requestParam.put("systmId", tangoSsoSystemId);
            requestParam.put("userId", uid);
            requestParam.put("userPwd", userPwd);
            requestParam.put("userPwdEx", userPwdEx);

            try {
                var responseSso = RestUtil.requestPost(ssoUrl + tangoSsoUrlLogin, requestParam);
                var tangoSsoResponseBody = responseSso.getMap();
                if (String.valueOf(tangoSsoResponseBody.get("loginUserStatus")).equals("200")) {
                    var userInfo = loginMapper.selectUserInfoById(uid);
                    if (userInfo == null) {
                        userInfo = new UserInfo(tangoSsoResponseBody);
                        userInfo.setPasswd(userPwd);
                        loginMapper.insertUserInfo(userInfo);
                    } else {
                        userInfo = new UserInfo(tangoSsoResponseBody);
                        userInfo.setPasswd(userPwd);
                        loginMapper.updateUserInfo(userInfo);
                    }

                    userInfo = loginMapper.selectUserInfoById(uid);
                    loginMapper.deleteTokensByUserId(uid);
                    if (userInfo != null) {
                        var accessToken = jwtUtil.createAccessToken(userInfo);
                        var refreshToken = jwtUtil.createRefreshToken(userInfo);
                        log.info("created token");
                        log.info("[accessToken] ::" + accessToken);
                        log.info("[refreshToken] ::" + refreshToken);

                        Map<String, Object> paramMap = new HashMap<>();
                        paramMap.put("userId", uid);
                        paramMap.put("accessToken", accessToken);
                        paramMap.put("refreshToken", refreshToken);
                        loginMapper.insertTokenInfo(paramMap);

                        var user = new UserInfo();
                        user.setUserId(userInfo.getUserId());
                        user.setUserNm(userInfo.getUserNm());
                        user.setAuth(userInfo.getAuth());
                        jwtUtil.createAccessTokenCookie(response, accessToken);
                        return ApiResponse.ok(user);
                    } else {
                        return ApiResponse.fail("오류가 발생하였습니다.");
                    }
                } else {
                    var message = loginTangoErr((int) tangoSsoResponseBody.get("loginUserStatus"));
                    return ApiResponse.fail(message);
                }
            } catch (Exception e) {
                return ApiResponse.fail("오류가 발생하였습니다.");
            }
        } else {
            var userInfo = loginMapper.login(uid, userPwd);
            if (userInfo != null) {
                if (userInfo.getLoginFailCnt() > 5) {
                    return ApiResponse.fail("로그인 5회 실패 하였습니다. 관리자에게 문의 해주세요.");
                }
                loginMapper.initLoginFailCnt(uid);
                if (checkLastLoginDay(userInfo.getLastLogginTime())) {
                    loginMapper.deleteTokensByUserId(uid);
                    var accessToken = jwtUtil.createAccessToken(userInfo);
                    var refreshToken = jwtUtil.createRefreshToken(userInfo);
                    log.info("created token");
                    log.info("[accessToken] ::" + accessToken);
                    log.info("[refreshToken] ::" + refreshToken);

                    Map<String, Object> paramMap = new HashMap<>();
                    paramMap.put("userId", uid);
                    paramMap.put("accessToken", accessToken);
                    paramMap.put("refreshToken", refreshToken);
                    loginMapper.insertTokenInfo(paramMap);

                    var user = new UserInfo();
                    user.setUserId(userInfo.getUserId());
                    user.setUserNm(userInfo.getUserNm());
                    user.setAuth(userInfo.getAuth());
                    jwtUtil.createAccessTokenCookie(response, accessToken);
                    return ApiResponse.ok(user);
                } else {
                    return ApiResponse.fail("SSO 최종 인증이 90일 경과 되었습니다.");
                }
            } else {
                loginMapper.updateUserLoginFailCount(uid);
                return ApiResponse.fail("일치 하는 SSO 인증정보가 없습니다.");
            }
        }
    }

    @Transactional
    public ApiResponse<?> validateToken(HttpServletRequest request, HttpServletResponse response) {
        var token = (String) request.getAttribute("accessToken");
        if (token == null) {
            return ApiResponse.fail();
        }

        var validToken = validateAndRefreshToken(token, response);
        if (validToken == null) {
            return ApiResponse.fail();
        }

        var userId = jwtUtil.getUserId(validToken, JwtUtil.ACCESS_TOKEN);
        var userInfo = loginMapper.selectUserInfoById(userId);
        return userInfo != null ? ApiResponse.ok(userInfo) : ApiResponse.fail();
    }

    @Transactional
    public ApiResponse<?> logout(String token, HttpServletResponse response) {
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        loginMapper.deleteTokensByUserId(userId);
        jwtUtil.clearAccessTokenCookie(response);
        return ApiResponse.ok();
    }

    public ApiResponse<?> getUserInfo(String token) {
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        var userInfo = loginMapper.selectUserInfoById(userId);
        if (userInfo != null) {
            return ApiResponse.ok(userInfo);
        }
        return ApiResponse.fail();
    }

    public String encryptSha512(String contents) {
        return encryptSha512(contents, null);
    }

    public String encryptSha512(String target, String salt) {
        try {
            MessageDigest objSha = MessageDigest.getInstance("SHA-512");
            if (salt != null) {
                objSha.update(salt.getBytes(StandardCharsets.UTF_8));
            }
            byte[] bytSha = objSha.digest(target.getBytes());
            BigInteger intNumber = new BigInteger(1, bytSha);
            String strHashCode = intNumber.toString(16);

            while (strHashCode.length() < 128) {
                strHashCode = "0" + strHashCode;
            }
            return strHashCode;
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException(e);
        }
    }

    @Transactional
    public String validateAndRefreshToken(String token, HttpServletResponse response) {
        if (token == null) {
            return null;
        }
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        var paramMap = new HashMap<String, Object>();
        paramMap.put("userId", userId);
        var info = loginMapper.selectTokenInfoByUserId(paramMap);

        if (info.isEmpty()) {
            jwtUtil.clearAccessTokenCookie(response);
            return null;
        } else {
            if (!token.equals(info.getFirst().get(JwtUtil.ACCESS_TOKEN))) {
                jwtUtil.clearAccessTokenCookie(response);
                return null;
            }
        }
        if (jwtUtil.validateToken(token, JwtUtil.ACCESS_TOKEN)) {
            return token;
        }

        var refreshToken = (String) info.getFirst().get(JwtUtil.REFRESH_TOKEN);
        if (jwtUtil.validateToken(refreshToken, JwtUtil.REFRESH_TOKEN)) {
            var userInfo = new UserInfo();
            userInfo.setUserId(userId);
            var newAccessToken = jwtUtil.createAccessToken(userInfo);
            paramMap.put("accessToken", newAccessToken);
            loginMapper.updateAccessToken(paramMap);
            jwtUtil.createAccessTokenCookie(response, newAccessToken);
            var newRefreshToken = jwtUtil.createRefreshToken(userInfo);
            paramMap.put("refreshToken", newRefreshToken);
            loginMapper.updateRefreshToken(paramMap);
            return newAccessToken;
        } else {
            loginMapper.deleteTokensByUserId(userId);
            jwtUtil.clearAccessTokenCookie(response);
            return null;
        }
    }

    public UserInfo getUserInfoById(String userId) {
        return loginMapper.selectUserInfoById(userId);
    }

    private String loginTangoErr(int code) {
        String result = "";
        switch (code) {
            case -1000:
            case -1001:
            case -1011:
                result = "Message : ID 또는 패스워드가 다릅니다.";
                break;
            case -1002:
                result = "Message : 계정 잠김";
                break;
            case -1003:
                result = "Message : 탈퇴회원";
                break;
            case -1004:
                result = "Message : 임시계정 기간 만료";
                break;
            case -1005:
                result = "Message : 장기 미사용자(180일)";
                break;
            case -1006:
                result = "Message : 단기 미사용자(90일)";
                break;
            case -1007:
                result = "Message : 비밀번호 미변경(90일)";
                break;
            case -1008:
                result = "Message : 5회 이상 비밀번호 오류, Tango에 문의 해주세요.";
                break;
            case -1009:
                result = "Message : 약관 미동의";
                break;
            case -1010:
                result = "Message : 시스템 권한 없음";
                break;
            case -9000:
                result = "Message : 알 수 없는 오류";
                break;
            default:
                result = "Message : 알 수 없는 오류";
                break;
        }

        return result;
    }

    private boolean checkLastLoginDay(String lastLoginDateStr) throws ParseException {
        if (lastLoginDateStr == null || lastLoginDateStr.isEmpty()) {
            return true;
        }

        Date lastLoginDate = DateUtils.parseDate(lastLoginDateStr, "yyyy-MM-dd HH:mm:ss");
        Date checkDate = DateUtils.addDays(lastLoginDate, Integer.parseInt(loginCheckDay));
        long value = new Date().getTime() - checkDate.getTime();
        value = value / (24 * 60 * 60 * 1000);

        if (value < 0) {
            return true;
        } else {
            return false;
        }
    }
}
