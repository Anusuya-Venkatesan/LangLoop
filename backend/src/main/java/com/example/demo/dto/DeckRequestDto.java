package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;

public class DeckRequestDto {

    @NotBlank
    private String title;

    private String description;

    private Integer capacity;

    private String mentorName;

    private String visibility;

    private Boolean isPublic;

    private String languageTrack;

    private Long languageTrackId;

    public DeckRequestDto() {
    }

    public DeckRequestDto(String title, String description) {
        this.title = title;
        this.description = description;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public String getMentorName() {
        return mentorName;
    }

    public void setMentorName(String mentorName) {
        this.mentorName = mentorName;
    }

    public String getVisibility() {
        return visibility;
    }

    public void setVisibility(String visibility) {
        this.visibility = visibility;
    }

    public Boolean getIsPublic() {
        return isPublic;
    }

    public void setIsPublic(Boolean isPublic) {
        this.isPublic = isPublic;
    }

    public String getLanguageTrack() {
        return languageTrack;
    }

    public void setLanguageTrack(String languageTrack) {
        this.languageTrack = languageTrack;
    }

    public Long getLanguageTrackId() {
        return languageTrackId;
    }

    public void setLanguageTrackId(Long languageTrackId) {
        this.languageTrackId = languageTrackId;
    }
}