package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.ChannelSubscription;
import com.tecnocampus.LS2.protube_back.dto.ChannelResponse;
import com.tecnocampus.LS2.protube_back.dto.SubscriptionResponse;
import com.tecnocampus.LS2.protube_back.repository.ChannelSubscriptionRepository;
import com.tecnocampus.LS2.protube_back.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class ChannelSubscriptionService {
    private final ChannelSubscriptionRepository subscriptions;
    private final UserRepository users;

    public ChannelSubscriptionService(ChannelSubscriptionRepository subscriptions, UserRepository users) {
        this.subscriptions = subscriptions;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ChannelResponse> list(long subscriberId) {
        return subscriptions.findBySubscriber_IdOrderByIdDesc(subscriberId).stream()
                .map(ChannelSubscription::getChannel)
                .map(channel -> new ChannelResponse(channel.getId(), channel.getDisplayName()))
                .toList();
    }

    @Transactional(readOnly = true)
    public SubscriptionResponse get(long subscriberId, long channelId) {
        return new SubscriptionResponse(subscriptions.existsBySubscriber_IdAndChannel_Id(subscriberId, channelId));
    }

    public SubscriptionResponse subscribe(long subscriberId, long channelId) {
        if (subscriberId == channelId) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot subscribe to your own channel.");
        }
        if (!users.existsById(channelId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Channel not found.");
        }
        if (!users.existsById(subscriberId)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        subscriptions.subscribe(subscriberId, channelId);
        return new SubscriptionResponse(true);
    }

    public SubscriptionResponse unsubscribe(long subscriberId, long channelId) {
        subscriptions.unsubscribe(subscriberId, channelId);
        return new SubscriptionResponse(false);
    }
}
