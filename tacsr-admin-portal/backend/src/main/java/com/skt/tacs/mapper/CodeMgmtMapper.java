package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.CamelCaseMap;


@Mapper
public interface CodeMgmtMapper {
    List<CamelCaseMap> selectCodeGroupList();

    Integer selectCodeGroupMgmtTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectCodeGroupMgmtList(Map<String, Object> param);

    Integer insertCodeGroup(Map<String, Object> param);

    Integer updateCodeGroup(Map<String, Object> param);

    Integer updateCodeGroupUseYn(Map<String, Object> param);

    Integer restoreCodeGroup(Map<String, Object> param);

    Integer selectCodeMgmtTotalCount(Map<String, Object> param);

    List<CamelCaseMap> selectCodeMgmtList(Map<String, Object> param);

    Integer insertCode(Map<String, Object> param);

    Integer updateCdId(Map<String, Object> param);

    Integer updateCode(Map<String, Object> param);

    Integer updateCodeUseYn(Map<String, Object> param);

    Integer restoreCode(Map<String, Object> param);

    Integer selectCodeIdCount(Map<String, Object> param);

    Integer selectCodeViewSeqCount(Map<String, Object> param);

    Integer codeGroupWithCodeCount(Map<String, Object> param);
}
