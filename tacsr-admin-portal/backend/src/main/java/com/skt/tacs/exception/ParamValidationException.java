package com.skt.tacs.exception;

import java.util.Map;

public class ParamValidationException extends RuntimeException {
    private final Map<String, String> errors;

    public ParamValidationException(Map<String, String> errors) {
        super("Fail to validate parameter" + errors);
        this.errors = errors;
    }

    public Map<String, String> getErrors() {
        return errors;
    }
}
