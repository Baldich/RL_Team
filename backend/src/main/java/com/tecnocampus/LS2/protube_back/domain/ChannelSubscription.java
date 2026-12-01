package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "channel_subscriptions", uniqueConstraints = @UniqueConstraint(
        name = "uk_subscriber_channel", columnNames = {"subscriber_id", "channel_id"}))
public class ChannelSubscription {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subscriber_id", nullable = false)
    private User subscriber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "channel_id", nullable = false)
    private User channel;

    protected ChannelSubscription() {}

    public User getChannel() { return channel; }
}
