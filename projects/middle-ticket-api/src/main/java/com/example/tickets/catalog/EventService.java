package com.example.tickets.catalog;

import com.example.tickets.inventory.Inventory;
import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class EventService {

    private final EventRepository events;
    private final Inventory inventory;
    private final Clock clock;

    EventService(EventRepository events, Inventory inventory, Clock clock) {
        this.events = events;
        this.inventory = inventory;
        this.clock = clock;
    }

    @Transactional
    public EventDetails create(String organizerId, EventRequest request) {
        Event event = new Event(
                organizerId,
                request.name(),
                request.venue(),
                request.startsAt(),
                request.salesOpenAt(),
                clock.instant());
        request.ticketTypes().forEach(type -> event.addTicketType(type.name(), type.price(), type.capacity()));
        return EventDetails.of(events.save(event));
    }

    @Transactional
    public EventDetails publish(String organizerId, Long id) {
        Event event = requireOwn(organizerId, id);
        event.publish();
        event.getTicketTypes().forEach(type -> inventory.open(type.getId(), type.getCapacity()));
        return EventDetails.of(event);
    }

    // #region evict
    /** The cache manager is transaction aware: the entry goes away after the commit, not before. */
    @Transactional
    @CacheEvict(cacheNames = CatalogCaches.EVENTS, key = "#id")
    public EventDetails describe(String organizerId, Long id, DescriptionRequest request) {
        Event event = requireOwn(organizerId, id);
        event.describe(request.name(), request.venue());
        return EventDetails.of(event);
    }
    // #endregion evict

    // #region read
    @Cacheable(cacheNames = CatalogCaches.EVENTS, key = "#id", sync = true)
    @Transactional(readOnly = true)
    public EventDetails getPublished(Long id) {
        return events.findByIdAndStatus(id, EventStatus.PUBLISHED)
                .map(EventDetails::of)
                .orElseThrow(() -> new BusinessException(ErrorCode.EVENT_NOT_FOUND));
    }

    @Cacheable(cacheNames = CatalogCaches.AVAILABILITY, key = "#id", sync = true)
    @Transactional(readOnly = true)
    public Availability availability(Long id) {
        List<Long> typeIds = events.findByIdAndStatus(id, EventStatus.PUBLISHED)
                .orElseThrow(() -> new BusinessException(ErrorCode.EVENT_NOT_FOUND))
                .getTicketTypes()
                .stream()
                .map(TicketType::getId)
                .toList();
        Map<Long, Integer> available = inventory.available(typeIds);
        return new Availability(typeIds.stream()
                .map(typeId -> new Availability.Remaining(typeId, available.get(typeId)))
                .toList());
    }
    // #endregion read

    @Transactional(readOnly = true)
    public EventDetails getOwn(String organizerId, Long id) {
        return EventDetails.of(requireOwn(organizerId, id));
    }

    private Event requireOwn(String organizerId, Long id) {
        return events.findByIdAndOrganizerId(id, organizerId)
                .orElseThrow(() -> new BusinessException(ErrorCode.EVENT_NOT_FOUND));
    }
}
