package com.skt.tacs.model.entity;

import java.io.Serializable;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Menus implements Serializable {
    private String menuId;
    private String parentId;
    private String path;
    private String menuName;
    private String component;
    private String menuAuth;
    private Integer sortOrder;
    private String useYn;
    private List<Menus> subMenu;
}
