package com.skt.tacs.exception;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.util.MultiValueMap;

import lombok.extern.slf4j.Slf4j;

@Slf4j
public class ParamValidator {
    private final Map<String, Object> param;
    private final List<Rule> rules = new ArrayList<>();
    private final Map<String, String> errors = new LinkedHashMap<>();

    private ParamValidator(Map<String, Object> param) {
        this.param = param;
    }

    public static ParamValidator of(Object raw) {
        Map<String, Object> map;
        if (raw instanceof MultiValueMap<?, ?> m) {
            map = new HashMap<>();
            m.forEach((k, v) -> {
                List<?> list = (List<?>) v;
                map.put((String) k,
                        list.size() == 1 ? list.get(0) : list);
            });
        } else if (raw instanceof Map<?, ?> m) {
            map = (Map<String, Object>) m;
        } else {
            throw new IllegalArgumentException("Unsupported type");
        }

        return new ParamValidator(map);
    }

    public ParamValidator rule(String key, Class<?> type) {
        return rule(key, type, true);
    }

    public ParamValidator rule(String key, Class<?> type, boolean required) {
        rules.add(new Rule(key, type, required));
        return this;
    }

    public void validate() {
        if (param == null) {
            throw new ParamValidationException(Map.of("param", "parameters are required"));
        }

        for (var key : param.keySet()) {
            var exists = rules.stream().anyMatch(r -> r.key.equals(key));
            if (!exists) {
                errors.put(key, "undefined parameter");
            }
        }

        for (var rule : rules) {
            var value = param.get(rule.key);

            if (rule.required && (value == null || (value instanceof String s && s.isBlank()))) {
                errors.put(rule.key, "required key");
                continue;
            }

            if (value != null) {
                checkType(rule.key, value, rule.type);
            }
        }

        if (!errors.isEmpty()) {
            throw new ParamValidationException(errors);
        }
    }

    public Map<String, Object> validateAndReturn() {
        validate();
        return param;
    }

    private void checkType(String key, Object value, Class<?> type) {
        try {
            if (type.equals(LocalDate.class) && value instanceof String s) {
                LocalDate.parse(s);
            } else if (type.equals(LocalDateTime.class) && value instanceof String s) {
                LocalDateTime.parse(s);
            } else if (type.equals(Date.class) && value instanceof String s) {
                var sdf = new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss");
                sdf.setLenient(false);
                sdf.parse(s);
            } else if (type.equals(List.class)) {
                if (!(value instanceof List) && !(value instanceof String)) {
                    errors.put(key, "must be list or string");
                }

                if (value instanceof String s) {
                    var obj = List.of(s);
                    param.put(key, obj);
                }
            } else if (!type.isInstance(value)) {
                if (!(Number.class.isAssignableFrom(type) && value instanceof Number)) {
                    errors.put(key, "must be of type:: " + type.getSimpleName());
                }
            }
        } catch (DateTimeParseException | java.text.ParseException e) {
            errors.put(key, "invalid format: " + e.getMessage());
        }
    }

    private static class Rule {
        final String key;
        final Class<?> type;
        final boolean required;

        Rule(String key, Class<?> type, boolean required) {
            this.key = key;
            this.type = type;
            this.required = required;
        }
    }
}
