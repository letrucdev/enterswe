package com.example.cafe.examples.table;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// #region controller
@RestController
@RequestMapping("/api/tables")
public class TableController {

    private final FloorPlan floorPlan;

    public TableController(FloorPlan floorPlan) {
        this.floorPlan = floorPlan;
    }

    @GetMapping
    List<CafeTable> free(@RequestParam(defaultValue = "1") int guests) {
        return floorPlan.freeTables(guests);
    }

    @GetMapping("/{id}")
    ResponseEntity<CafeTable> get(@PathVariable long id) {
        return ResponseEntity.of(floorPlan.find(id));
    }

    @PutMapping("/{id}/occupancy")
    ResponseEntity<CafeTable> setOccupancy(@PathVariable long id, @RequestBody OccupancyRequest request) {
        return ResponseEntity.of(floorPlan.setOccupied(id, request.occupied()));
    }
}
// #endregion controller
