package com.skt.tacs.model.entity;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import com.skt.tacs.common.constants.CommonConstants.RoleType;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserInfo implements Serializable {
    private static final long serialVersionUID = 8120663710411133384L;

    public static final String ATTRIBUTE_NAME = "_userInfo";

    private String userId;
    private String userNm;
    private String passwd;
    private String createDate;
    private String updateDate;
    private Integer logginCnt;
    private String lastLogginTime;
    private String lastIdUpdate;
    private String authorId;
    private String auth;
    private int useFlag;
    private String orgId;
    private String orgNm;
    private List<RoleType> roles;
    private String adminYn;
    private int loginFailCnt;

    public UserInfo(String userId) {
        this.userId = userId;
    }

    public UserInfo(Map<String, Object> param) {
        this.userId = (String) param.get("userId");
        this.userNm = (String) param.get("userNm");
        this.orgId = (String) param.get("orgId");
        this.orgNm = (String) param.get("orgNm");
        this.auth = "3";
    }

    // 커스텀 메서드
    public boolean hasRole(final RoleType roleType) {
        return roleType != null && this.roles != null && this.roles.contains(roleType);
    }

    public boolean isAdmin() {
        return this.hasRole(RoleType.ADMIN) || this.hasRole(RoleType.SYSTEM);
    }

    public String getAdminYn() {
        return isAdmin() ? "Y" : "N";
    }
}
