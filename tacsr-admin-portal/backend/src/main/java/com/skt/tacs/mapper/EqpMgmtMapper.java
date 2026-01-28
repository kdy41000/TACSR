package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;

@Mapper
public interface EqpMgmtMapper {
    Integer selectEqpTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectEqpList(Map<String, Object> param);

    long getMaxEqpId();

    Integer insertEqp(Map<String, Object> param);

    Integer updateEqp(Map<String, Object> param);

    Integer deleteEqp(Map<String, Object> param);

    Integer deleteEqpApiKeys(Map<String, Object> param);

    List<CamelCaseMap> selectEqpListByIp(Map<String, Object> param);

    Integer selectEmsMqConfCount(Map<String, Object> param);

    Integer updateEmsMqConfIp(Map<String, Object> param);
}
