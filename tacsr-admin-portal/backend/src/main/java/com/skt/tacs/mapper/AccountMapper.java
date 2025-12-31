package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface AccountMapper {
    Integer selectLogMgmtListTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectLogMgmtList(Map<String, Object> param);

    Integer selectStatisticsListTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectStatisticsList(Map<String, Object> param);

    Integer selectAccountMgmtListTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectAccountMgmtList(Map<String, Object> param);

    Integer initLoginFailCnt(Map<String, Object> param);

    Integer deleteAccount(Map<String, Object> param);

    Integer updateAccount(Map<String, Object> param);

    List<CamelCaseMap> selectAuthMgmtList(Map<String, Object> param);

    Integer updateMenuAuth(Map<String, Object> param);
}
