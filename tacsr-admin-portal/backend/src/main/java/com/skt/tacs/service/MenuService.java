package com.skt.tacs.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.skt.tacs.mapper.LoginMapper;
import com.skt.tacs.mapper.MenuMapper;
import com.skt.tacs.model.dto.response.ApiResponse;
import com.skt.tacs.model.entity.Menus;
import com.skt.tacs.security.authentication.JwtUtil;

@Slf4j
@Service
@RequiredArgsConstructor
public class MenuService {
    private final MenuMapper menuMapper;
    private final JwtUtil jwtUtil;
    private final LoginMapper loginMapper;

    @Transactional
    public ApiResponse<?> access(Map<String, Object> param, HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userId = jwtUtil.getUserId(token, JwtUtil.ACCESS_TOKEN);
        var userInfo = loginMapper.selectUserInfoById(userId);
        var path = (String) param.get("path");
        var menuName = (String) param.get("menuName");

        String clientIp = getClientIp(request);

        var actionType = param.get("actionType") != null ? (String) param.get("actionType") : null;
        var searchValue = param.get("searchValue") != null ? (String) param.get("searchValue") : null;

        var paramMap = new HashMap<String, Object>();
        paramMap.put("userId", userId);
        paramMap.put("orgId", userInfo.getOrgId());
        paramMap.put("menuId", path);
        paramMap.put("menuName", menuName);
        paramMap.put("ip", clientIp);

        paramMap.put("actionType", actionType);
        paramMap.put("searchValue", searchValue);

        menuMapper.insertWebLog(paramMap);

        return ApiResponse.ok();
    }

    public List<Menus> menus(HttpServletRequest request) {
        var token = (String) request.getAttribute("accessToken");
        var userAuth = jwtUtil.getAuth(token, JwtUtil.ACCESS_TOKEN);
        var param = new HashMap<String, Object>();
        param.put("auth", userAuth);
        var allMenus = menuMapper.selectAllMenus(param);

        var menuMap = allMenus.stream().collect(Collectors.toMap(Menus::getMenuId, m -> m));

        List<Menus> rootMenus = new ArrayList<>();

        for (var menu : allMenus) {
            if (menu.getParentId() == null) {
                rootMenus.add(menu);
            } else {
                var parent = menuMap.get(menu.getParentId());
                if (parent != null) {
                    if (parent.getSubMenu() == null) {
                        parent.setSubMenu(new ArrayList<>());
                    }
                    parent.getSubMenu().add(menu);
                }
            }
        }

        return rootMenus;
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }

        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}
