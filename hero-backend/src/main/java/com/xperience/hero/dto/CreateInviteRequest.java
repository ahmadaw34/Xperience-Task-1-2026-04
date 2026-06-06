package com.xperience.hero.dto;

import java.util.List;

public record CreateInviteRequest(
        List<String> inviteeEmails
) {
}
