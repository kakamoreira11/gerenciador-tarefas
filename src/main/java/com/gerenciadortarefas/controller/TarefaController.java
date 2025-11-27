package com.gerenciadortarefas.controller;

import com.gerenciadortarefas.model.Tarefa;
import com.gerenciadortarefas.service.TarefaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/tarefas")
@CrossOrigin(origins = "*")
public class TarefaController {
    
    @Autowired
    private TarefaService tarefaService;
    
    @GetMapping
    public ResponseEntity<List<Tarefa>> listarTodas() {
        List<Tarefa> tarefas = tarefaService.listarTodas();
        return ResponseEntity.ok(tarefas);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tarefa> buscarPorId(@PathVariable Long id) {
        Optional<Tarefa> tarefa = tarefaService.buscarPorId(id);
        return tarefa.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody Tarefa tarefa) {
        try {
            tarefa.setId(null);
            Tarefa tarefaSalva = tarefaService.salvar(tarefa);
            return ResponseEntity.status(HttpStatus.CREATED).body(tarefaSalva);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao salvar tarefa: " + e.getMessage());
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @Valid @RequestBody Tarefa tarefa) {
        if (!tarefaService.existe(id)) {
            return ResponseEntity.notFound().build();
        }
        try {
            tarefa.setId(id); 
            Tarefa tarefaAtualizada = tarefaService.salvar(tarefa);
            return ResponseEntity.ok(tarefaAtualizada);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao atualizar tarefa: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluir(@PathVariable Long id) {
        if (!tarefaService.existe(id)) {
            return ResponseEntity.notFound().build();
        }
        try {
            tarefaService.excluir(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao excluir tarefa: " + e.getMessage());
        }
    }
}