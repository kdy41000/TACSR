package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.UserInfo;

@Mapper
public interface LoginMapper {
    List<Map<String, Object>> selectTokenInfoByUserId(Map<String, Object> param);

    UserInfo selectUserInfoById(String userId);

    UserInfo login(String userId, String passwd);

    Integer initLoginFailCnt(String userId);

    Integer updateUserLoginFailCount(String userId);

    Integer deleteTokensByUserId(String userId);

    Integer insertTokenInfo(Map<String, Object> param);

    Integer validateAccessToken(String accessToken);

    Integer validateRefreshToken(String refreshToken);

    Integer updateAccessToken(Map<String, Object> param);

    Integer updateRefreshToken(Map<String, Object> param);

    Integer insertUserInfo(UserInfo userInfo);

    Integer updateUserInfo(UserInfo userInfo);
}
