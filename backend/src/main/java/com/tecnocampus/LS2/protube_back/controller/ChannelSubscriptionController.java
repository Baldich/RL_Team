package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.dto.ChannelResponse;
import com.tecnocampus.LS2.protube_back.dto.RegistrationResponse;
import com.tecnocampus.LS2.protube_back.dto.SubscriptionResponse;
import com.tecnocampus.LS2.protube_back.services.ChannelSubscriptionService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
public class ChannelSubscriptionController {
    private final ChannelSubscriptionService subscriptions;

    public ChannelSubscriptionController(ChannelSubscriptionService subscriptions) {
        this.subscriptions = subscriptions;
    }

    @GetMapping
    public List<ChannelResponse> list(@AuthenticationPrincipal RegistrationResponse user) {
        return subscriptions.list(user.id());
    }

    @GetMapping("/{channelId}")
    public SubscriptionResponse get(@AuthenticationPrincipal RegistrationResponse user, @PathVariable long channelId) {
        return subscriptions.get(user.id(), channelId);
    }

    @PutMapping("/{channelId}")
    public SubscriptionResponse subscribe(@AuthenticationPrincipal RegistrationResponse user, @PathVariable long channelId) {
        return subscriptions.subscribe(user.id(), channelId);
    }

    @DeleteMapping("/{channelId}")
    public SubscriptionResponse unsubscribe(@AuthenticationPrincipal RegistrationResponse user, @PathVariable long channelId) {
        return subscriptions.unsubscribe(user.id(), channelId);
    }
}
