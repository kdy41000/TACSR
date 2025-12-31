package com.skt.tacs.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.skt.tacs.model.entity.Menus;

@Mapper
public interface MenuMapper {
    Integer insertWebLog(Map<String, Object> param);

    List<Menus> selectAllMenus(Map<String, Object> param);
}
