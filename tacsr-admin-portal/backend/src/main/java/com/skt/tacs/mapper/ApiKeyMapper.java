package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface ApiKeyMapper {
    Integer selectApiKeyTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectApiKeyList(Map<String, Object> param);

    List<CamelCaseMap> selectEqpEmsNmByEmsIp(Map<String, Object> param);

    Integer insertApiKey(Map<String, Object> param);

    Integer updateTtlExpDtm(Map<String, Object> param);

    Integer updateDelYn(Map<String, Object> param);

    Integer restoreApiKey(Map<String, Object> param);

    Integer updateActiveYn(Map<String, Object> param);

    Integer validateApiKey(Map<String, Object> param);
}
