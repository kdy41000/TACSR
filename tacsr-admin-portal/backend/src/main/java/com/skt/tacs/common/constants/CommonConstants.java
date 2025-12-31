package com.skt.tacs.common.constants;

public interface CommonConstants {
    // ALARM TYPE
    enum AlarmType {
        FM(1, "FM"), PM(2, "PM");

        private final int value;

        private final String name;

        AlarmType(final int value, final String name) {
            this.value = value;
            this.name = name;
        }

        public int getValue() {
            return value;
        }

        public String getName() {
            return name;
        }
    }

    // Severity
    enum Severity {
        CRITICAL(1), MAJOR(2), MINOR(3), WARNING(4), INFO(5);

        private final int value;

        Severity(final int value) {
            this.value = value;
        }

        public int getValue() {
            return value;
        }
    }

    // device type
    enum DeviceType {
        WEB, MOBILE;
    }

    // 권한
    enum RoleType {
        /** 시스템관리자 */
        SYSTEM(1),

        /** 관리자 */
        ADMIN(2),

        /** 사용자 */
        USER(3);

        private final int value;

        RoleType(final int value) {
            this.value = value;
        }

        public int getValue() {
            return value;
        }
    }

    // 파일 그룹
    enum FileGrpType {
        /** 게시판 */
        BOARD("BOARD"),

        /** 에디터 첨부파일 */
        EDITOR("EDITOR"),

        /** 업무관리 > 작업요청 : EXP개통, 상접개통 */
        TASK_REQUEST("TASK", "REQUEST"),

        /** 업무관리 > 작업요청 : 수시라우팅 */
        TASK_ROUTING("TASK", "ROUTING"),

        /** 업무관리 > 백업일지 */
        TASK_BACKUP("TASK", "BACKUP"),

        /** 업무관리 > 작업계획서 */
        TASK_PLAN("TASK", "PLAN"),

        /** 업무관리 > 공사 */
        TASK_WORK("TASK", "WORK"),

        /** 임시저장 */
        TEMP("TEMP"),

        /** 기타 */
        ETC("ETC");

        private final String group;
        private final String subGroup;

        FileGrpType(final String group) {
            this.group = group;
            this.subGroup = "";
        }

        FileGrpType(final String group, final String subGroup) {
            this.group = group;
            this.subGroup = subGroup;
        }

        public String getGroup() {
            return group;
        }

        public String getSubGroup() {
            return subGroup;
        }
    }

    // 파일 구분
    enum FileType {
        /** 이미지 */
        IMAGE,

        /** 첨부파일 */
        ATTACH,

        /** 업무관리 > 작업요청 : 요청내용 첨부파일 */
        REQUEST,

        /** 업무관리 > 작업요청 : 검토결과 첨부파일 */
        REVIEW,

        /** 업무관리 > 작업요청 : 답변내용 첨부파일 */
        REPLY,

        /** 업무관리 > 작업계획서 : 작업첨부파일 */
        WORKFILE,

        /** 업무관리 > 작업계획서 : 결과첨부파일 */
        RESULTFILE,

        /** 업무관리 > 공사 : 공문 */
        OFFICIAL,

        /** 메일 수신목록 CSV 파일 */
        MAIL_CSV,

        /** 기타 */
        ETC
    }

    // 전송망 타입
    enum LnsType {
        AT_DACS(0, "AT_DACS"),

        AT_DACS_OED(1, "AT_DACS_OED"),

        AT_UBINET(2, "AT_유비넷"),

        ECI_XDM(3, "ECI_XDM"),

        ECI_XDM_E1(4, "ECI_XDM_E1"),

        QDF(5, "QDF");

        private final int code;

        private final String name;

        LnsType(final int code, final String name) {
            this.code = code;
            this.name = name;
        }

        public int getCode() {
            return code;
        }

        public String getName() {
            return name;
        }
    }

    enum LnsLocalConnection {
        AVAILABLE("[잔여]"),

        TEMPORARY("[임시할당]");

        private final String text;

        LnsLocalConnection(final String text) {
            this.text = text;
        }

        public String getText() {
            return text;
        }
    }

    enum E1UseStatus {
        ACTIVE("운용"),

        BADNESS("불량"),

        AVAILABLE("여유"),

        TEMPORARY("임시할당");

        private final String text;

        E1UseStatus(final String text) {
            this.text = text;
        }

        public String getText() {
            return text;
        }
    }

    enum E1SigType {
        PRI("PRI"),

        NO7("NO.7"),

        R2("R2"),

        OTHER("OTHER");

        private final String text;

        E1SigType(final String text) {
            this.text = text;
        }

        public String getText() {
            return text;
        }
    }

    enum OpenStatus {
        // 대기중
        WAITING("0"),

        // 실행중
        EXECUTING("1"),

        // 개통성공
        OPEN_SUCCESS("11"),

        // 개통실패
        OPEN_FAILURE("12"),

        // 삭제성공
        DELETED_SUCCESS("21"),

        // 삭제실패
        DELETED_FAILURE("22");

        private final String value;

        OpenStatus(final String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    enum OpenCmdType {
        /** TRD 검증 */
        TRD,

        /** BO 검증 */
        BO,

        /** 법인개통 */
        EO,

        /** 법인해지 */
        ER,

        /** No.7개통 */
        NO,

        /** No.7해지 */
        NR,

        /** SIP개통 */
        SO,

        /** SIP해지 */
        SR,

        /** 개통상태확인 */
        PR,

        /** 자동개통 */
        @Deprecated
        OPEN,
        /** 해지 */
        @Deprecated
        CLOSE,
    }

    enum RouteParamGroup {
        ROUTE("ROUTE PARAMETERS"),

        OWNER("GENERIC PARAMETERS IN ROUTE OWNER"),

        ANALYSIS("GENERIC PARAMETERS IN ROUTE ANALYSIS");

        private final String text;

        RouteParamGroup(final String text) {
            this.text = text;
        }

        public String getText() {
            return text;
        }
    }

    enum MailTemplateType {
        TICKET("T01");

        private final String code;

        MailTemplateType(final String code) {
            this.code = code;
        }

        public String getCode() {
            return code;
        }
    }

    enum NotiType {
        PUSH(0), SMS(1), EMAIL(2);

        private final int code;

        NotiType(final int code) {
            this.code = code;
        }

        public int getCode() {
            return code;
        }
    }

    enum NotiEventType {
        FAILURE(0, "F", "고장"),

        VOC(1, "T02", "업무-VoC"),

        TICKET(2, "T01", "업무-T/T"),

        TASK(3, "T03", "업무-Task"),

        APPROVAL(4, "A01", "결재"), // APP 추가 필요

        ETC(9, "ETC", ""); // APP 추가 필요

        private final int eventType;

        private final String pushType;

        private final String pushTitle;

        NotiEventType(final int eventType, final String pushType, final String pushTitle) {
            this.eventType = eventType;
            this.pushType = pushType;
            this.pushTitle = pushTitle;
        }

        public int getEventType() {
            return eventType;
        }

        public String getPushType() {
            return pushType;
        }

        public String getPushTitle() {
            return pushTitle;
        }
    }

    enum ThresholdDataType {
        DEFAULT("default"), OS("os"), DB("db"), NETWORK("network");

        private final String code;

        ThresholdDataType(final String code) {
            this.code = code;
        }

        public String getCode() {
            return code;
        }
    }

    // 트랜잭션 결과 코드
    enum TransResultCode {
        /** 성공 */
        SUCCESS(200),

        /** 중복값 */
        DUPLICATE(-100),

        /** 실패 */
        FAIL(-500);

        private final int value;

        TransResultCode(final int value) {
            this.value = value;
        }

        public int getValue() {
            return value;
        }
    }
}
