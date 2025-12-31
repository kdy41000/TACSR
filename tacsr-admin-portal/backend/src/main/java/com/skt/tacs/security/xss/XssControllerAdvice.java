package com.skt.tacs.security.xss;

import org.springframework.beans.propertyeditors.StringTrimmerEditor;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.InitBinder;
import org.springframework.web.util.HtmlUtils;

@ControllerAdvice
public class XssControllerAdvice {
    @InitBinder
    public void initBinder(WebDataBinder binder) {
        binder.registerCustomEditor(String.class, new StringTrimmerEditor(false) {
            @Override
            public void setAsText(String text) {
                if (text != null) {
                    super.setValue(HtmlUtils.htmlEscape(text));
                } else {
                    super.setValue(null);
                }
            }
        });
    }
}
