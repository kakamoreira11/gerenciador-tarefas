package com.gerenciadortarefas.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Entity
@Table(name = "tarefas")
public class Tarefa {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Título é obrigatório")
    @Column(nullable = false)
    private String titulo;
    
    @NotBlank(message = "Responsável é obrigatório")
    @Column(nullable = false)
    private String responsavel;
    
    @NotNull(message = "Data de término é obrigatória")
    @Column(name = "data_termino", nullable = false)
    private LocalDate dataTermino;
    
    @Column(columnDefinition = "TEXT")
    private String detalhamento;
    
    // Construtores
    public Tarefa() {}
    
    public Tarefa(String titulo, String responsavel, LocalDate dataTermino, String detalhamento) {
        this.titulo = titulo;
        this.responsavel = responsavel;
        this.dataTermino = dataTermino;
        this.detalhamento = detalhamento;
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    
    public String getResponsavel() { return responsavel; }
    public void setResponsavel(String responsavel) { this.responsavel = responsavel; }
    
    public LocalDate getDataTermino() { return dataTermino; }
    public void setDataTermino(LocalDate dataTermino) { this.dataTermino = dataTermino; }
    
    public String getDetalhamento() { return detalhamento; }
    public void setDetalhamento(String detalhamento) { this.detalhamento = detalhamento; }
    
    public boolean isAtrasada() {
        return dataTermino.isBefore(LocalDate.now());
    }
    
    public String getDataTerminoFormatada() {
        return dataTermino.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    }
}