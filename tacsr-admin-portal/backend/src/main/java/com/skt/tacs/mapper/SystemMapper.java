package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface SystemMapper {
    Integer selectSystemTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectSystemList(Map<String, Object> param);

    Integer updateExpFuncUseYn(Map<String, Object> param);

    Integer insertEmsMqConf(Map<String, Object> param);

    List<CamelCaseMap> selectEmsMqNm(Map<String, Object> param);

    Integer deleteEmsMqConf(Map<String, Object> param);

    Integer updateApiKeysByEqpId(Map<String, Object> param);

    Integer selectSystemHistoryTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectSystemHistoryList(Map<String, Object> param);
}
